// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract TaskMarketplace {
    address public owner;

    struct Task {
        string name;
        address payable selectedBidder;
        uint256 bidAmount;
        bool isCompleted;
        bool exists;
    }

    // Mapping from Task Name to Task details
    mapping(string => Task) public tasks;

    event BidPlaced(string taskName, address indexed bidder, uint256 amount);
    event WinnerSelected(string taskName, address indexed bidder, uint256 amount);
    event PaymentReleased(string taskName, address indexed bidder, uint256 amount);

    constructor() {
        owner = msg.sender;
    }

    // Interns call this function and attach ETH test funds to place a bid on a specific task
    function placeBid(string memory _taskName) public payable {
        require(msg.value > 0, "Bid must be greater than 0");
        require(!tasks[_taskName].isCompleted, "Task already completed");
        
        // For simplicity, updating or setting the highest/latest bid for the task
        tasks[_taskName] = Task({
            name: _taskName,
            selectedBidder: payable(msg.sender),
            bidAmount: msg.value,
            isCompleted: false,
            exists: true
        });

        emit BidPlaced(_taskName, msg.sender, msg.value);
    }

    // Only the contract deployer can release the locked funds to the intern once work is done
    function releasePayment(string memory _taskName) public {
        require(msg.sender == owner, "Only owner can release payment");
        Task storage task = tasks[_taskName];
        require(task.exists, "Task does not exist");
        require(!task.isCompleted, "Payment already released");
        require(task.bidAmount > 0, "No funds locked");

        task.isCompleted = true;
        task.selectedBidder.transfer(task.bidAmount);

        emit PaymentReleased(_taskName, task.selectedBidder, task.bidAmount);
    }
}