// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title TaskMarketplace
 * @dev Escrow-backed decentralized task marketplace for interns and employers.
 */
contract TaskMarketplace {
    enum TaskStatus { Open, Assigned, Completed }

    struct Bid {
        address payable bidder;
        uint256 amount;
    }

    struct Task {
        uint256 id;
        address employer;
        string taskDetailsIPFS;
        uint256 budget;
        address payable selectedBidder;
        TaskStatus status;
        bool exists;
    }

    uint256 public taskCount;
    mapping(uint256 => Task) public tasks;
    mapping(uint256 => Bid[]) public taskBids;

    event TaskCreated(uint256 indexed taskId, address indexed employer, uint256 budget, string taskDetailsIPFS);
    event BidPlaced(uint256 indexed taskId, address indexed bidder, uint256 amount);
    event BidAccepted(uint256 indexed taskId, address indexed selectedBidder, uint256 amount);
    event PaymentReleased(uint256 indexed taskId, address indexed intern, uint256 amount);

    modifier onlyEmployer(uint256 _taskId) {
        require(tasks[_taskId].employer == msg.sender, "Only task creator can perform this action");
        _;
    }

    function createTask(string memory _taskDetailsIPFS) external payable {
        require(msg.value > 0, "Budget must be greater than zero");
        
        taskCount++;
        tasks[taskCount] = Task({
            id: taskCount,
            employer: msg.sender,
            taskDetailsIPFS: _taskDetailsIPFS,
            budget: msg.value,
            selectedBidder: payable(address(0)),
            status: TaskStatus.Open,
            exists: true
        });

        emit TaskCreated(taskCount, msg.sender, msg.value, _taskDetailsIPFS);
    }

    function placeBid(uint256 _taskId, uint256 _bidAmount) external {
        Task storage task = tasks[_taskId];
        require(task.exists, "Task does not exist");
        require(task.status == TaskStatus.Open, "Task is no longer open for bidding");
        require(msg.sender != task.employer, "Employers cannot bid on their own task");

        taskBids[_taskId].push(Bid({
            bidder: payable(msg.sender),
            amount: _bidAmount
        }));

        emit BidPlaced(_taskId, msg.sender, _bidAmount);
    }

    function acceptBid(uint256 _taskId, uint256 _bidIndex) external onlyEmployer(_taskId) {
        Task storage task = tasks[_taskId];
        require(task.status == TaskStatus.Open, "Task not open");
        
        Bid storage chosenBid = taskBids[_taskId][_bidIndex];
        task.selectedBidder = chosenBid.bidder;
        task.status = TaskStatus.Assigned;

        emit BidAccepted(_taskId, chosenBid.bidder, chosenBid.amount);
    }

    function releasePayment(uint256 _taskId) external onlyEmployer(_taskId) {
        Task storage task = tasks[_taskId];
        require(task.status == TaskStatus.Assigned, "Task must be assigned first");
        require(task.selectedBidder != address(0), "No intern assigned");

        uint256 paymentAmount = task.budget;
        task.status = TaskStatus.Completed;

        (bool success, ) = task.selectedBidder.call{value: paymentAmount}("");
        require(success, "ETH transfer failed");

        emit PaymentReleased(_taskId, task.selectedBidder, paymentAmount);
    }

    function getTaskBids(uint256 _taskId) external view returns (Bid[] memory) {
        return taskBids[_taskId];
    }
}