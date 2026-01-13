// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@chainlink/contracts/src/v0.8/vrf/dev/VRFConsumerBaseV2Plus.sol";
import "@chainlink/contracts/src/v0.8/vrf/dev/libraries/VRFV2PlusClient.sol";

contract MockVRFCoordinator {
    
    uint256 public nextRequestId = 1;
    mapping(uint256 => address) public consumers;
    
    function requestRandomWords(
        VRFV2PlusClient.RandomWordsRequest memory req
    ) external returns (uint256) {
        uint256 requestId = nextRequestId++;
        consumers[requestId] = msg.sender;
        return requestId;
    }
    
    function fulfillRandomWords(uint256 requestId, uint256[] memory randomWords) external {
        address consumer = consumers[requestId];
        require(consumer != address(0), "Invalid Request");
        
        // Call back
        // Using low-level call to simulate VRF Coordinator behavior
        (bool success, ) = consumer.call(
            abi.encodeWithSelector(
                VRFConsumerBaseV2Plus.rawFulfillRandomWords.selector,
                requestId,
                randomWords
            )
        );
        require(success, "Callback failed");
    }
}
