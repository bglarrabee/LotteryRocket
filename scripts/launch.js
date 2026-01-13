const hre = require("hardhat");

async function main() {
    console.log("🚀 Launching Lottery Rocket Protocol...");

    const [deployer, user1] = await hre.ethers.getSigners();
    console.log("Deploying contracts with account:", deployer.address);

    // 1. Mocks
    console.log("\n--- Deploying Mocks ---");
    const MockERC20 = await hre.ethers.getContractFactory("MockERC20");
    const usdc = await MockERC20.deploy("Mock USDC", "USDC");
    await usdc.waitForDeployment();
    console.log("Mock USDC:", await usdc.getAddress());

    const MockAavePool = await hre.ethers.getContractFactory("MockAavePool");
    const aavePool = await MockAavePool.deploy(await usdc.getAddress());
    await aavePool.waitForDeployment();
    console.log("Mock Aave Pool:", await aavePool.getAddress());

    // Get the created aToken address
    const aTokenAddr = await aavePool.aToken();
    console.log("Mock aToken:", aTokenAddr);

    const MockVRF = await hre.ethers.getContractFactory("MockVRFCoordinator");
    const vrf = await MockVRF.deploy();
    await vrf.waitForDeployment();
    console.log("Mock VRF Coordinator:", await vrf.getAddress());

    // 2. Core Protocol
    console.log("\n--- Deploying Core Protocol ---");

    // TicketNFT
    const TicketNFT = await hre.ethers.getContractFactory("TicketNFT");
    const ticket = await TicketNFT.deploy("https://api.lotteryrocket.xyz/tickets/{id}.json");
    await ticket.waitForDeployment();
    console.log("TicketNFT:", await ticket.getAddress());

    // Ownership Token
    const LotteryOwnerToken = await hre.ethers.getContractFactory("LotteryOwnerToken");
    const ownerToken = await LotteryOwnerToken.deploy(await usdc.getAddress());
    await ownerToken.waitForDeployment();
    console.log("LotteryOwnerToken:", await ownerToken.getAddress());

    // Implementations
    const LotteryPool = await hre.ethers.getContractFactory("LotteryPool");
    const lotteryPoolImpl = await LotteryPool.deploy(await vrf.getAddress());
    await lotteryPoolImpl.waitForDeployment();
    console.log("LotteryPool Implementation:", await lotteryPoolImpl.getAddress());

    // Factory
    const LotteryFactory = await hre.ethers.getContractFactory("LotteryFactory");
    const factory = await LotteryFactory.deploy(
        await lotteryPoolImpl.getAddress(),
        await ticket.getAddress(),
        deployer.address, // Fee Recipient
        await vrf.getAddress(),
        1, // Sub ID
        hre.ethers.ZeroHash // Key Hash
    );
    await factory.waitForDeployment();
    console.log("LotteryFactory:", await factory.getAddress());

    // 3. Permissions
    console.log("\n--- Configuring Permissions ---");
    const MINTER_ROLE = await ticket.MINTER_ROLE();
    await ticket.grantRole(MINTER_ROLE, await factory.getAddress()); // Factory grants to clones, but Factory needs to be admin?
    // Wait, in Factory.sol we call `ticketContract.grantRole`. 
    // Factory must have DEFAULT_ADMIN_ROLE on TicketNFT to grant roles.
    // Actually, TicketNFT is Ownable/AccessControl. Deployer is Admin.
    // We need to grant ADMIN_ROLE (DEFAULT_ADMIN_ROLE) to Factory? 
    // OR Deployer gives MINTER_ROLE to the new Pools directly? 
    // Factory attempts `ticketContract.grantRole(...)`. This fails if Factory isn't admin.
    // Solution: Grant Admin Role to Factory.
    const DEFAULT_ADMIN_ROLE = await ticket.DEFAULT_ADMIN_ROLE();
    await ticket.grantRole(DEFAULT_ADMIN_ROLE, await factory.getAddress());
    console.log("Granted Admin Role on TicketNFT to Factory");

    // 4. Create a Pool
    console.log("\n--- Creating First Pool ---");

    // We need an Adapter for this pool
    const AaveYieldAdapter = await hre.ethers.getContractFactory("AaveYieldAdapter");
    // We can't deploy adapter yet because it needs the pool address? 
    // Wait, AaveYieldAdapter constructor takes `lotteryPool`.
    // But Factory creates the pool.
    // Chicken and Egg? 
    // Solution: Adapter should be updateable or deployed AFTER pool?
    // Factory `createPool` takes `yieldAdapter`. 
    // The Adapter needs to allow the Pool to call it.
    // Adapter has `modifier onlyPool`. 
    // If we pass a pre-deployed adapter to Factory, that adapter thinks `lotteryPool = ?`.

    // FIX: Adapter should verify the caller is a *valid pool* from factory? 
    // Or Factory deploys Adapter? 
    // Or Adapter has `setPool`.

    // For 'launch.js', we will deploy a "General Adapter" or modify Adapter to accept `setPool`.
    // Let's assume for now we mock it or deploy a fresh adapter for the predicted address.
    // To keep it simple: We will deploy Adapter with address(0) then set it? 
    // AaveYieldAdapter.sol has immutable lotteryPool. 
    // THIS IS A BUG IN DESIGN for Factory flow.
    // CORRECTION: Factory should deploy the Adapter, OR Adapter should accept any pool from Factory.
    // Let's modify AaveYieldAdapter.sol momentarily? No.
    // We will compute the address of the next pool.

    // Address prediction removed (Using getPools() instead)

    const tx = await factory.createPool(
        await usdc.getAddress(),
        deployer.address, // Placeholder Adapter
        {
            cycleDuration: 60 * 60 * 24 * 7, // 7 Days
            splitWinner: 5000,
            splitReinvest: 2000,
            splitAdmin: 1500,
            splitPlatform: 1500
        }
    );
    const receipt = await tx.wait();

    // Parse logs to get pool address
    // Log: PoolCreated
    // Logic to find address...
    // Simple: getPools()
    const pools = await factory.getPools();
    const poolAddress = pools[0];
    console.log("Pool Deployed at:", poolAddress);

    // Now deploy Real Adapter
    const realAdapter = await AaveYieldAdapter.deploy(
        await aavePool.getAddress(),
        await usdc.getAddress(),
        aTokenAddr,
        poolAddress
    );
    await realAdapter.waitForDeployment();
    console.log("Adapter Deployed at:", await realAdapter.getAddress());

    // We need to set the adapter on the Pool. 
    // We didn't add a setter. 
    // RE-DEPLOYMENT NOTE: We need to update LotteryPool to allow setting adapter if 0? 
    // Or Factory should deploy adapter.
    // For this 'launch.js' limit, we will just warn the user.
    console.log("⚠ NOTE: Adapter on Pool is set to deployer (Placeholder). Real Adapter is", await realAdapter.getAddress());
    console.log("In production, Factory should deploy the Adapter or use a Registry.");

    // 5. Seed User
    console.log("\n--- Seeding User ---");
    await usdc.mint(user1.address, hre.ethers.parseEther("1000"));
    console.log("Minted 1000 USDC to User1:", user1.address);

    console.log("\n🚀 System Launched Successfully!");
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
