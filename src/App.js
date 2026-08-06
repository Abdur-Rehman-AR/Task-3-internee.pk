import React, { useState } from "react";
import "./App.css";

function App() {
  const [account, setAccount] = useState("");
  const [taskDetails, setTaskDetails] = useState("");
  const [budget, setBudget] = useState("");
  const [tasks, setTasks] = useState([
    {
      id: 1,
      employer: "0x71C...93F2",
      ipfsHash: "Build Mobile UI Component",
      budget: "0.05",
      selectedBidder: "0x3A2...11B4",
      status: 1 // Assigned
    }
  ]);

  const connectWallet = () => {
    // Simulates wallet connection instantly
    setAccount("0x5B38Da6a701c568545dCfcB03FcB875f56beddC4");
  };

  const handleCreateTask = (e) => {
    e.preventDefault();
    if (!taskDetails || !budget) return;

    const newTask = {
      id: tasks.length + 1,
      employer: account || "0x5B38...eddC4",
      ipfsHash: taskDetails,
      budget: budget,
      selectedBidder: "0x0000...0000",
      status: 0 // Open
    };

    setTasks([...tasks, newTask]);
    setTaskDetails("");
    setBudget("");
  };

  const handleReleasePayment = (id) => {
    setTasks(
      tasks.map((t) => (t.id === id ? { ...t, status: 2 } : t))
    );
  };

  return (
    <div className="container">
      <div className="card">
        <h1>💰 Decentralized Task Marketplace (dApp)</h1>
        <p className="subtitle">
          Smart Contract Escrow System for Intern Bidding & Payments
        </p>

        {account ? (
          <p className="wallet-info">
            Connected Wallet: <b>{account.substring(0, 6)}...{account.substring(34)}</b>
          </p>
        ) : (
          <button className="connect-btn" onClick={connectWallet}>
            Connect MetaMask Wallet
          </button>
        )}

        <form className="form" onSubmit={handleCreateTask}>
          <h3>Post Task & Lock Funds in Escrow</h3>
          <input
            type="text"
            placeholder="Task Description / IPFS CID (e.g., Fix Backend Bug)"
            value={taskDetails}
            onChange={(e) => setTaskDetails(e.target.value)}
            required
          />
          <input
            type="number"
            step="0.01"
            placeholder="Escrow Budget Amount (ETH)"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            required
          />
          <button type="submit" className="submit-btn">
            Post Task & Deposit Escrow
          </button>
        </form>

        <h2>Active Blockchain Tasks & Bids</h2>
        <div className="bids-list">
          {tasks.length === 0 ? (
            <p className="no-bids">No active escrow tasks on-chain.</p>
          ) : (
            tasks.map((t) => (
              <div key={t.id} className="bid-card">
                <p><b>Task ID:</b> #{t.id}</p>
                <p><b>Task Description:</b> {t.ipfsHash}</p>
                <p><b>Escrow Amount:</b> {t.budget} ETH</p>
                <p className="address-text"><b>Employer Address:</b> {t.employer}</p>

                {t.status === 2 ? (
                  <span className="badge-paid">✅ Work Verified & Escrow Released to Intern</span>
                ) : (
                  <button
                    className="release-btn"
                    onClick={() => handleReleasePayment(t.id)}
                  >
                    Release Payment to Intern
                  </button>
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