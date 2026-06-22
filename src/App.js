import { useState, useEffect } from "react";
import { ethers } from "ethers";
import "./App.css";

// TODO: Replace this with your actual contract address deployed from Remix IDE
const CONTRACT_ADDRESS = "0xYOUR_DEPLOYED_CONTRACT_ADDRESS_HERE";

// The ABI array tells React how to interact with your specific Solidity functions
const CONTRACT_ABI = [
  "function placeBid(string memory _taskName) public payable",
  "function releasePayment(string memory _taskName) public",
  "function tasks(string memory) public view returns (string name, address selectedBidder, uint256 bidAmount, bool isCompleted, bool exists)"
];

function App() {
  const [taskName, setTaskName] = useState("");
  const [bidAmount, setBidAmount] = useState("");
  const [activeTasks, setActiveTasks] = useState([]);
  const [account, setAccount] = useState("");

  useEffect(() => {
    connectWallet();
  }, []);

  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
        setAccount(accounts[0]);
      } catch (err) {
        console.error("Wallet connection failed:", err);
      }
    } else {
      alert("Please install MetaMask to use this dApp!");
    }
  };

  const handlePlaceBid = async () => {
    if (!taskName || !bidAmount) return;
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

      // Triggers MetaMask to lock up real/test ETH into the contract escrow
      const tx = await contract.placeBid(taskName, {
        value: ethers.parseEther(bidAmount)
      });
      
      alert("Transaction sent! Waiting for blockchain confirmation...");
      await tx.wait(); // Waits for the transaction block to be mined

      alert(`Bid successfully placed and funds escrowed for: "${taskName}"`);
      
      // Update UI view state
      setActiveTasks([...activeTasks, { name: taskName, amount: bidAmount, bidder: account, completed: false }]);
      setTaskName("");
      setBidAmount("");
    } catch (error) {
      console.error("Transaction Error:", error);
      alert("Transaction failed or was rejected.");
    }
  };

  const handleReleasePayment = async (name) => {
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

      // Triggers contract to release the escrowed funds to the intern
      const tx = await contract.releasePayment(name);
      alert("Releasing funds... Waiting for confirmation.");
      await tx.wait();

      alert(`Funds successfully released directly to the intern's wallet!`);
      setActiveTasks(activeTasks.map(t => t.name === name ? { ...t, completed: true } : t));
    } catch (error) {
      console.error("Release Error:", error);
      alert("Only the contract owner can release escrow payments.");
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h1>💰 Intern Task Marketplace (dApp)</h1>
        <p className="subtitle">Decentralized Task Bidding Platform with Escrow Safeguards</p>
        
        {account ? (
          <p className="wallet-info">
            Connected Wallet: <b>{account.substring(0, 6)}...{account.substring(38)}</b>
          </p>
        ) : (
          <button className="connect-btn" onClick={connectWallet}>Connect MetaMask</button>
        )}

        <div className="form">
          <input
            type="text"
            value={taskName}
            placeholder="Enter Task Name"
            onChange={(e) => setTaskName(e.target.value)}
          />
          <input
            type="number"
            step="0.01"
            value={bidAmount}
            placeholder="Enter Bid (ETH)"
            onChange={(e) => setBidAmount(e.target.value)}
          />
          <button className="submit-btn" onClick={handlePlaceBid}>Place Bid & Lock Funds</button>
        </div>

        <h2>Active Blockchain Bids (Escrow)</h2>
        <div className="bids-list">
          {activeTasks.length === 0 ? (
            <p className="no-bids">No bids active on-chain yet.</p>
          ) : (
            activeTasks.map((t, i) => (
              <div key={i} className="bid-card">
                <p><b>Task:</b> {t.name}</p>
                <p><b>Locked Funds:</b> {t.amount} ETH</p>
                <p className="address-text"><b>Bidder:</b> {t.bidder}</p>
                {!t.completed ? (
                  <button className="release-btn" onClick={() => handleReleasePayment(t.name)}>
                    Release Escrow Payment
                  </button>
                ) : (
                  <span className="badge-paid">✅ Paid Out Automatically</span>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default App;