// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/proxy/Clones.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "./LotteryPool.sol";
import "./TicketNFT.sol";
import "../interfaces/ILotteryPool.sol"; // For struct

/**
 * @title LotteryFactory
 * @notice Factory for deploying new Lottery Pools.
 */
contract LotteryFactory is AccessControl {
    using Clones for address;

    bytes32 public constant POOL_CREATOR_ROLE = keccak256("POOL_CREATOR_ROLE");

    // Immutables
    address public immutable implementation;
    TicketNFT public immutable ticketContract;
    address public immutable platformFeeRecipient;
    address public immutable vrfCoordinator;
    uint256 public immutable subscriptionId;
    bytes32 public immutable keyHash;

    // Registry
    address[] public pools;
    mapping(address => bool) public isPool;
    uint256 public nextPoolId = 1;

    event PoolCreated(address indexed poolAddress, uint256 poolId, address depositToken);

    constructor(
        address _implementation,
        address _ticketContract,
        address _platformFeeRecipient,
        address _vrfCoordinator,
        uint256 _subscriptionId,
        bytes32 _keyHash
    ) {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(POOL_CREATOR_ROLE, msg.sender);
        
        implementation = _implementation;
        ticketContract = TicketNFT(_ticketContract);
        platformFeeRecipient = _platformFeeRecipient;
        vrfCoordinator = _vrfCoordinator;
        subscriptionId = _subscriptionId;
        keyHash = _keyHash;
    }

    /**
     * @notice Creates a new Lottery Pool.
     * @param depositToken The ERC-20 token for this pool.
     * @param yieldAdapter The adapter for this pool (Must be deployed beforehand or we deploy it here?). 
     *        For flexibility, we accept a deployed adapter address.
     * @param config The pool configuration.
     */
    function createPool(
        address depositToken,
        address yieldAdapter,
        ILotteryPool.PoolConfig memory config
    ) external onlyRole(POOL_CREATOR_ROLE) returns (address) {
        
        address pool = implementation.clone();
        uint256 poolId = nextPoolId++;

        // Initialize
        LotteryPool(pool).initialize(
            depositToken,
            address(ticketContract),
            yieldAdapter,
            poolId,
            msg.sender, // Admin
            config,
            subscriptionId,
            keyHash,
            platformFeeRecipient
        );

        // Grant Minter Role to the new Pool
        // Factory must be admin of TicketContract to do this, OR Admin must do it manually.
        // Usually, Factory has MINTER_ROLE and Grants it? No, Factory just helps deploy.
        // Admin (msg.sender) must likely manage permissions.
        // Better: TicketNFT grants ADMIN_ROLE to Factory? 
        // Let's assume TicketNFT grants MINTER_ROLE to the *Pool*?
        // Actually, we need to call ticketContract.grantRole(MINTER_ROLE, pool).
        // For this to work, Factory needs to be admin of Ticket Contract.
        ticketContract.grantRole(ticketContract.MINTER_ROLE(), pool);

        pools.push(pool);
        isPool[pool] = true;

        emit PoolCreated(pool, poolId, depositToken);
        return pool;
    }

    function getPools() external view returns (address[] memory) {
        return pools;
    }
}
