// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

/**
 * @title LotteryOwnerToken
 * @notice Fixed supply token (100,000) that earns protocol fees.
 * @dev Implements a magnified dividend-per-share algorithm for O(1) distribution.
 */
contract LotteryOwnerToken is ERC20, Ownable {
    using SafeERC20 for IERC20;

    IERC20 public immutable paymentToken; // e.g., USDC
    uint256 public constant MAGNITUDE = 2**128;
    
    uint256 public magnifiedDividendPerShare;
    mapping(address => int256) public magnifiedDividendCorrections;
    mapping(address => uint256) public withdrawnDividends;
    
    uint256 public totalDividendsDistributed;

    event DividendsDistributed(address indexed from, uint256 amount);
    event DividendWithdrawn(address indexed to, uint256 amount);

    constructor(address _paymentToken) ERC20("Lottery Owner Token", "LOT") Ownable(msg.sender) {
        paymentToken = IERC20(_paymentToken);
        _mint(msg.sender, 100000 * 10**18); // 100k Tokens
    }

    /**
     * @notice Distributes dividends to all holders.
     * @dev The contract must receive the tokens before calling this, or use 'transmit'.
     */
    function distributeDividends(uint256 amount) external {
        require(totalSupply() > 0, "No supply");
        require(amount > 0, "Amount must be > 0");

        // Pull tokens
        paymentToken.safeTransferFrom(msg.sender, address(this), amount);
        
        magnifiedDividendPerShare += (amount * MAGNITUDE) / totalSupply();
        totalDividendsDistributed += amount;

        emit DividendsDistributed(msg.sender, amount);
    }

    /**
     * @notice Viewable accumulative dividend of a user.
     */
    function accumulativeDividendOf(address _owner) public view returns (uint256) {
        return uint256(int256(magnifiedDividendPerShare * balanceOf(_owner)) + magnifiedDividendCorrections[_owner]) / MAGNITUDE;
    }

    /**
     * @notice Viewable withdrawable dividend of a user.
     */
    function withdrawableDividendOf(address _owner) public view returns (uint256) {
        return accumulativeDividendOf(_owner) - withdrawnDividends[_owner];
    }

    /**
     * @notice Withdraws the caller's pending dividends.
     */
    function claimDividends() external {
        uint256 _withdrawable = withdrawableDividendOf(msg.sender);
        if (_withdrawable > 0) {
            withdrawnDividends[msg.sender] += _withdrawable;
            paymentToken.safeTransfer(msg.sender, _withdrawable);
            emit DividendWithdrawn(msg.sender, _withdrawable);
        }
    }

    // Hook to update corrections on transfer
    function _update(address from, address to, uint256 value) internal override {
        super._update(from, to, value);

        if (value > 0) {
            int256 _magCorrection = int256(magnifiedDividendPerShare * value);
            magnifiedDividendCorrections[from] += _magCorrection;
            magnifiedDividendCorrections[to] -= _magCorrection;
        }
    }
    
    // Recovery
    function rescueTokens(address token, uint256 amount) external onlyOwner {
        require(token != address(paymentToken), "Cannot rescue dividend token");
        IERC20(token).safeTransfer(msg.sender, amount);
    }
}
