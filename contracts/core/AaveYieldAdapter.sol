// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "../interfaces/IYieldAdapter.sol";

// Minimal Aave V3 Interface
interface IPool {
    function supply(address asset, uint256 amount, address onBehalfOf, uint16 referralCode) external;
    function withdraw(address asset, uint256 amount, address to) external returns (uint256);
}

/**
 * @title AaveYieldAdapter
 * @notice Adapter for Aave V3 Protocol.
 */
contract AaveYieldAdapter is IYieldAdapter, Ownable {
    using SafeERC20 for IERC20;

    IPool public immutable aavePool;
    IERC20 public immutable underlyingAsset;
    IERC20 public immutable aToken; // The interest bearing token
    
    address public immutable lotteryPool;

    modifier onlyPool() {
        require(msg.sender == lotteryPool, "Only Lottery Pool");
        _;
    }

    constructor(
        address _aavePool,
        address _asset,
        address _aToken,
        address _lotteryPool
    ) Ownable(msg.sender) {
        aavePool = IPool(_aavePool);
        underlyingAsset = IERC20(_asset);
        aToken = IERC20(_aToken);
        lotteryPool = _lotteryPool;
    }

    function supply(uint256 amount) external override onlyPool returns (uint256) {
        // Transfer from Pool to here
        underlyingAsset.safeTransferFrom(msg.sender, address(this), amount);
        
        // Approve Aave
        underlyingAsset.forceApprove(address(aavePool), amount);
        
        // Supply to Aave, 'onBehalfOf' this adapter (so we hold aTokens)
        aavePool.supply(address(underlyingAsset), amount, address(this), 0);
        
        return 0; // Index not mocked here
    }

    function withdraw(uint256 amount) external override onlyPool returns (uint256) {
        // Aave withdraws to 'to'
        // We withdraw to the Lottery Pool directly
        return aavePool.withdraw(address(underlyingAsset), amount, lotteryPool);
    }

    function claimYield(address recipient) external override onlyPool returns (uint256) {
        // Yield = Balance - Principal
        // But Principal is tracked by LotteryPool.
        // The Adapter just holds All.
        // Wait, 'claimYield' implies sending *only* the yield.
        
        // Strategy: 
        // 1. Check total aToken balance.
        // 2. Caller tells us how much 'principal' expects to remain? 
        //    Actually, LotteryPool knows its Principal.
        //    So LotteryPool calls: withdraw(balance - principal).
        
        // Implementation: This function might be redundant if logic is in Pool.
        // But for interface compliance:
        
        uint256 total = totalValue();
        // We need to know principal to separate yield.
        // For now, we assume the Pool calculates how much to withdraw.
        return 0;
    }

    function totalValue() public view override returns (uint256) {
        return aToken.balanceOf(address(this));
    }
    
    function asset() external view override returns (address) {
        return address(underlyingAsset);
    }
    
    // Emergency Rescue
    function rescueTokens(address token, address to, uint256 amount) external onlyOwner {
        IERC20(token).safeTransfer(to, amount);
    }
}
