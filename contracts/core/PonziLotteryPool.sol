// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./LotteryPool.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

/**
 * @title PonziLotteryPool
 * @notice A lottery pool where early depositors get higher winning odds.
 * @dev Inherits standard pool but overrides ticket minting logic.
 */
contract PonziLotteryPool is LotteryPool {
    using SafeERC20 for IERC20;
    
    constructor(address _vrfCoordinator) LotteryPool(_vrfCoordinator) {}
    
    uint256 public constant MAX_MULTIPLIER = 200; // 2.00x (Basis points or percent? Let's use 100 scale. 200 = 2x)
    uint256 public constant MIN_MULTIPLIER = 100; // 1.00x

    /**
     * @notice Overrides the internal deposit hook logic (conceptually).
     * @dev Since LotteryPool.deposit() is external and non-virtual in our base, 
     *      we normally would need to override it. 
     *      Wait, LotteryPool.deposit IS virtual in our implementation? 
     *      Checking base... It's `external`, not `virtual`.
     *      We need to make `deposit` virtual in LotteryPool.sol first.
     *      
     *      Assuming we modify LotteryPool.sol to be `virtual`, 
     *      or we replicate logic here.
     *      
     *      Let's implement a separate function `depositPonzi` or 
     *      we'll rely on a modification to the base contract.
     *      For this task, I will assume I can modify the Base `LotteryPool`.
     */
     
    // We will redeclare deposit to shadow it, but strictly we should override.
    // Ideally, update LotteryPool to allow overrides. 
    // For now, I'll create a new `depositWeighted` function.
    
    function calculateMultiplier() public view returns (uint256) {
        if (status != PoolStatus.Active) return MIN_MULTIPLIER;
        
        uint256 elapsed = block.timestamp - currentDraw.startTime;
        uint256 duration = config.cycleDuration;
        
        if (elapsed >= duration) return MIN_MULTIPLIER;
        
        // Linear Decay: Start at MAX, End at MIN
        // Multiplier = MAX - ( (MAX-MIN) * elapsed / duration )
        uint256 decay = ((MAX_MULTIPLIER - MIN_MULTIPLIER) * elapsed) / duration;
        return MAX_MULTIPLIER - decay;
    }

    /**
     * @notice Deposit with Time-Weighted Odds.
     * @dev Mints extra tickets based on multiplier.
     *      NOTE: Principal is still 1:1. Only Tickets (Odds) are magnified.
     *      This means 1 Ticket != 1 Token redeemable.
     *      We must track "Principal" separately from "Ticket Balance" if 1 Ticket != 1 Token.
     *      
     *      Base LotteryPool assumes `burn(amount)` burns `amount` tickets to get `amount` principal.
     *      If we mint 2x Tickets, user can burn them for 2x Principal? NO.
     *      RUG PULL RISK if not handled.
     *      
     *      Solution: 
     *      1. TicketNFT tracks "Voting Power" (The Tickets).
     *      2. Pool tracks "Principal Balance" (Mapping in Pool).
     *      
     *      Since base implementation relies on `ticketContract.burn`, 
     *      we cannot use standard TicketNFT for Ponzi if Principal != TicketBalance.
     *      
     *      Alternative:
     *      The "Ticket" is the Weighted Share.
     *      The "Principal" is tracked inside this contract.
     */
    mapping(address => uint256) public userPrincipal;

    function depositWeighted(uint256 amount) external nonReentrant whenNotPaused {
        require(amount > 0, "Amount > 0");
        require(status == PoolStatus.Active, "Pool inactive");

        // 1. Transfer Principal
        depositToken.safeTransferFrom(msg.sender, address(this), amount);
        
        // 2. Supply to Yield
        yieldAdapter.supply(amount);
        totalPrincipal += amount;
        userPrincipal[msg.sender] += amount;

        // 3. Calculate Weighted Tickets
        uint256 multiplier = calculateMultiplier();
        uint256 ticketsToMint = (amount * multiplier) / 100;
        
        // 4. Mint Tickets
        ticketContract.mint(msg.sender, poolId, ticketsToMint, "");
        
        emit Deposited(msg.sender, amount, ticketsToMint);
    }
    
    function withdrawWeighted(uint256 amountPrincipal) external nonReentrant {
        require(userPrincipal[msg.sender] >= amountPrincipal, "Insufficient Principal");
        
        // To withdraw, we must burn PROPORTIONAL tickets? 
        // Or burn ALL tickets?
        // Complexity: If I bought early (2x) and late (1x), my average weight is mixed.
        // It's hard to know exactly how many tickets correspond to `amountPrincipal`.
        
        // SIMPLIFICATION:
        // You can only withdraw if you burn ALL your tickets for this pool?
        // OR: We calculate average burn rate.
        
        // Let's use Ratio: 
        // userTotalTickets / userTotalPrincipal = currentRatio.
        // ticketsToBurn = amountPrincipal * currentRatio.
        
        uint256 totalTickets = ticketContract.balanceOf(msg.sender, poolId);
        uint256 totalPrin = userPrincipal[msg.sender];
        
        if (totalPrin == 0) return;
        
        uint256 ticketsToBurn = (amountPrincipal * totalTickets) / totalPrin;
        
        ticketContract.burn(msg.sender, poolId, ticketsToBurn);
        userPrincipal[msg.sender] -= amountPrincipal;
        totalPrincipal -= amountPrincipal;
        
        yieldAdapter.withdraw(amountPrincipal);
        depositToken.safeTransfer(msg.sender, amountPrincipal);
        
        emit Withdrawn(msg.sender, amountPrincipal, ticketsToBurn);
    }
}
