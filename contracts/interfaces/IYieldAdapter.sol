// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IYieldAdapter {
    /**
     * @notice Supplies assets to the yield source.
     * @param amount The amount of valid underlying tokens to supply.
     * @return liquidityIndex The liquidity index at the time of supply (if relevant).
     */
    function supply(uint256 amount) external returns (uint256);

    /**
     * @notice Withdraws assets from the yield source.
     * @param amount The amount of underlying to withdraw.
     * @return actualAmount The actual amount withdrawn.
     */
    function withdraw(uint256 amount) external returns (uint256);

    /**
     * @notice Claims yielded interest.
     * @param recipient The address to send the yield to.
     * @return yieldAmount The amount of yield claimed.
     */
    function claimYield(address recipient) external returns (uint256 yieldAmount);

    /**
     * @notice Returns the total value held by the adapter for this pool.
     */
    function totalValue() external view returns (uint256);
    
    /**
     * @notice Returns the underlying asset address.
     */
    function asset() external view returns (address);
}
