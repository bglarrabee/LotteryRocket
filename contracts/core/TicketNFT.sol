// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/token/ERC1155/extensions/ERC1155Burnable.sol";
import "@openzeppelin/contracts/token/ERC1155/extensions/ERC1155Supply.sol";

/**
 * @title TicketNFT
 * @notice Global ERC-1155 Ticket Contract for the Lottery Protocol.
 * @dev Maps TokenID to PoolID. Only registered LotteryPools can mint tickets.
 *      Includes Supply tracking for winner probability calculations.
 */
contract TicketNFT is ERC1155, AccessControl, ERC1155Burnable, ERC1155Supply {
    
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant URI_SETTER_ROLE = keccak256("URI_SETTER_ROLE");

    // Events
    event MinterRoleGranted(address indexed account);
    event MinterRoleRevoked(address indexed account);

    constructor(string memory uri_) ERC1155(uri_) {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(URI_SETTER_ROLE, msg.sender);
    }

    /**
     * @notice Mints tickets to a user.
     * @dev Only callable by valid Lottery Pools (MINTER_ROLE).
     * @param account The address ensuring the tickets.
     * @param id The Pool ID (Token ID).
     * @param amount The number of tickets (shares).
     * @param data Additional data.
     */
    function mint(address account, uint256 id, uint256 amount, bytes memory data)
        public
        onlyRole(MINTER_ROLE)
    {
        _mint(account, id, amount, data);
    }

    /**
     * @notice Batch mints tickets.
     * @param to The address receiving the tickets.
     * @param ids Array of Pool IDs.
     * @param amounts Array of ticket amounts.
     * @param data Additional data.
     */
    function mintBatch(address to, uint256[] memory ids, uint256[] memory amounts, bytes memory data)
        public
        onlyRole(MINTER_ROLE)
    {
        _mintBatch(to, ids, amounts, data);
    }

    /**
     * @notice Sets the metadata URI.
     * @param newuri The new URI string.
     */
    function setURI(string memory newuri) public onlyRole(URI_SETTER_ROLE) {
        _setURI(newuri);
    }

    // Overrides required by Solidity

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC1155, AccessControl)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }

    function _update(address from, address to, uint256[] memory ids, uint256[] memory values)
        internal
        override(ERC1155, ERC1155Supply)
    {
        super._update(from, to, ids, values);
    }
}
