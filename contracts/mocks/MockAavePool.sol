// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract MockAToken is ERC20 {
    address public underlying;
    constructor(address _underlying) ERC20("Mock aToken", "aMOCK") {
        underlying = _underlying;
    }
    
    function mint(address to, uint256 amount) external {
        _mint(to, amount);
    }
    
    function burn(address from, uint256 amount) external {
        _burn(from, amount);
    }
}

contract MockAavePool {
    MockAToken public aToken;
    IERC20 public asset;
    
    constructor(address _asset) {
        asset = IERC20(_asset);
        aToken = new MockAToken(_asset);
    }

    function supply(address _asset, uint256 amount, address onBehalfOf, uint16 referralCode) external {
        asset.transferFrom(msg.sender, address(this), amount);
        aToken.mint(onBehalfOf, amount);
    }

    function withdraw(address _asset, uint256 amount, address to) external returns (uint256) {
        aToken.burn(msg.sender, amount);
        asset.transfer(to, amount);
        return amount;
    }
}
