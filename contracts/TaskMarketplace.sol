pragma solidity ^0.8.20;

contract TaskMarketplace {

    struct Bid {
        address bidder;
        uint amount;
    }

    Bid[] public bids;

    function placeBid() public payable {
        bids.push(Bid(msg.sender, msg.value));
    }

    function releasePayment(uint index) public {
        payable(bids[index].bidder).transfer(bids[index].amount);
    }
}