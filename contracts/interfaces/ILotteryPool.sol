// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface ILotteryPool {
    // Enums
    enum PoolStatus {
        Active,
        Paused,
        Drawing,
        Settling,
        Shutdown
    }

    // Structs
    struct PoolConfig {
        uint256 cycleDuration;
        uint16 splitWinner;       // Basis points
        uint16 splitReinvest;     // Basis points
        uint16 splitAdmin;        // Basis points
        uint16 splitPlatform;     // Basis points
    }

    // Events
    event Deposited(address indexed user, uint256 amount, uint256 ticketsMinted);
    event Withdrawn(address indexed user, uint256 amount, uint256 ticketsBurned);
    event DrawStarted(uint256 indexed cycleId, uint256 snapshotBlock);
    event WinnerSelected(uint256 indexed cycleId, uint256 winningTicketId);
    event PrizeDistributed(uint256 indexed cycleId, address indexed winner, uint256 amount);
    event YieldReinvested(uint256 amount);

    // External Functions
    function deposit(uint256 amount) external;
    // function withdraw(uint256 amount) external; // REMOVED: Perpetual Model
    function claimRefund(uint256 amount) external; // Only in Shutdown
    function shutdownPool() external;
    
    function startDraw() external;
    function submitWinner(address winner) external;
    
    function getPoolStatus() external view returns (PoolStatus);
    function getCurrentCycleId() external view returns (uint256);
}
