import React, { useState, useEffect } from "react";
import { ethers } from "ethers";

const tokenAAddress = "0x8fdC9021e03f4D035c743e143309ED2D98C36aA5";
const usdcAddress = "0xC06B962625F4AeB76fA33331C602668A1140c014";
const tokenSwapAddress = "0x7B3d2d6d17cA641133e24e49612D4012dBe60879";

// TokenA & USDC ABI (Minimal ERC20 ABI)
const erc20ABI = [
	{
		"inputs": [],
		"stateMutability": "nonpayable",
		"type": "constructor"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "spender",
				"type": "address"
			},
			{
				"internalType": "uint256",
				"name": "allowance",
				"type": "uint256"
			},
			{
				"internalType": "uint256",
				"name": "needed",
				"type": "uint256"
			}
		],
		"name": "ERC20InsufficientAllowance",
		"type": "error"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "sender",
				"type": "address"
			},
			{
				"internalType": "uint256",
				"name": "balance",
				"type": "uint256"
			},
			{
				"internalType": "uint256",
				"name": "needed",
				"type": "uint256"
			}
		],
		"name": "ERC20InsufficientBalance",
		"type": "error"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "approver",
				"type": "address"
			}
		],
		"name": "ERC20InvalidApprover",
		"type": "error"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "receiver",
				"type": "address"
			}
		],
		"name": "ERC20InvalidReceiver",
		"type": "error"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "sender",
				"type": "address"
			}
		],
		"name": "ERC20InvalidSender",
		"type": "error"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "spender",
				"type": "address"
			}
		],
		"name": "ERC20InvalidSpender",
		"type": "error"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "address",
				"name": "owner",
				"type": "address"
			},
			{
				"indexed": true,
				"internalType": "address",
				"name": "spender",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "value",
				"type": "uint256"
			}
		],
		"name": "Approval",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "address",
				"name": "from",
				"type": "address"
			},
			{
				"indexed": true,
				"internalType": "address",
				"name": "to",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "value",
				"type": "uint256"
			}
		],
		"name": "Transfer",
		"type": "event"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "owner",
				"type": "address"
			},
			{
				"internalType": "address",
				"name": "spender",
				"type": "address"
			}
		],
		"name": "allowance",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "spender",
				"type": "address"
			},
			{
				"internalType": "uint256",
				"name": "value",
				"type": "uint256"
			}
		],
		"name": "approve",
		"outputs": [
			{
				"internalType": "bool",
				"name": "",
				"type": "bool"
			}
		],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "account",
				"type": "address"
			}
		],
		"name": "balanceOf",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "decimals",
		"outputs": [
			{
				"internalType": "uint8",
				"name": "",
				"type": "uint8"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "name",
		"outputs": [
			{
				"internalType": "string",
				"name": "",
				"type": "string"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "symbol",
		"outputs": [
			{
				"internalType": "string",
				"name": "",
				"type": "string"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "totalSupply",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "to",
				"type": "address"
			},
			{
				"internalType": "uint256",
				"name": "value",
				"type": "uint256"
			}
		],
		"name": "transfer",
		"outputs": [
			{
				"internalType": "bool",
				"name": "",
				"type": "bool"
			}
		],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "from",
				"type": "address"
			},
			{
				"internalType": "address",
				"name": "to",
				"type": "address"
			},
			{
				"internalType": "uint256",
				"name": "value",
				"type": "uint256"
			}
		],
		"name": "transferFrom",
		"outputs": [
			{
				"internalType": "bool",
				"name": "",
				"type": "bool"
			}
		],
		"stateMutability": "nonpayable",
		"type": "function"
	}
];

// TokenSwap Contract ABI
const tokenSwapABI = [
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "_TokenA",
				"type": "address"
			},
			{
				"internalType": "address",
				"name": "_USDC",
				"type": "address"
			}
		],
		"stateMutability": "nonpayable",
		"type": "constructor"
	},
	{
		"inputs": [],
		"name": "TokenA",
		"outputs": [
			{
				"internalType": "contract IERC20",
				"name": "",
				"type": "address"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "USDC",
		"outputs": [
			{
				"internalType": "contract IERC20",
				"name": "",
				"type": "address"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "exchangeRate",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "owner",
		"outputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_newRate",
				"type": "uint256"
			}
		],
		"name": "setExchangeRate",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "amountTokenA",
				"type": "uint256"
			}
		],
		"name": "swapTokenAForUSDC",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "amountUSDC",
				"type": "uint256"
			}
		],
		"name": "swapUSDCForTokenA",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	}
];

function App() {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [account, setAccount] = useState(null);
  const [tokenAContract, setTokenAContract] = useState(null);
  const [usdcContract, setUsdcContract] = useState(null);
  const [tokenSwapContract, setTokenSwapContract] = useState(null);
  const [tokenABalance, setTokenABalance] = useState(0);
  const [usdcBalance, setUsdcBalance] = useState(0);
  const [exchangeRate, setExchangeRate] = useState(0);
  const [amount, setAmount] = useState("");

  useEffect(() => {
    if (account) {
      loadBalances();
      getExchangeRate();
    }
  }, [account]);

  const connectWallet = async () => {
    if (window.ethereum) {
      const providerInstance = new ethers.BrowserProvider(window.ethereum);
      await providerInstance.send("eth_requestAccounts", []);
      const signerInstance = await providerInstance.getSigner();
      const address = await signerInstance.getAddress();

      setProvider(providerInstance);
      setSigner(signerInstance);
      setAccount(address);

      setTokenAContract(new ethers.Contract(tokenAAddress, erc20ABI, signerInstance));
      setUsdcContract(new ethers.Contract(usdcAddress, erc20ABI, signerInstance));
      setTokenSwapContract(new ethers.Contract(tokenSwapAddress, tokenSwapABI, signerInstance));
    } else {
      alert("Please install MetaMask!");
    }
  };

  const loadBalances = async () => {
    if (!signer) return;

    const tokenABalance = await tokenAContract.balanceOf(account);
    const usdcBalance = await usdcContract.balanceOf(account);

    const tokenADecimals = await tokenAContract.decimals();
    const usdcDecimals = await usdcContract.decimals();

    setTokenABalance(ethers.formatUnits(tokenABalance, tokenADecimals));
    setUsdcBalance(ethers.formatUnits(usdcBalance, usdcDecimals));
  };

  const getExchangeRate = async () => {
    if (!tokenSwapContract) return;
    const rate = await tokenSwapContract.exchangeRate();
    setExchangeRate(rate.toString());
  };

  const approveTokenA = async () => {
    const amountWei = ethers.parseUnits(amount, await tokenAContract.decimals());
    const tx = await tokenAContract.approve(tokenSwapAddress, amountWei);
    await tx.wait();
    alert("TokenA Approved!");
  };

  const approveUSDC = async () => {
    const amountWei = ethers.parseUnits(amount, await usdcContract.decimals());
    const tx = await usdcContract.approve(tokenSwapAddress, amountWei);
    await tx.wait();
    alert("USDC Approved!");
  };

  const swapTokenAForUSDC = async () => {
    const amountWei = ethers.parseUnits(amount, await tokenAContract.decimals());
    const tx = await tokenSwapContract.swapTokenAForUSDC(amountWei);
    await tx.wait();
    alert("Swapped TokenA for USDC!");
    loadBalances();
  };

  const swapUSDCForTokenA = async () => {
    const amountWei = ethers.parseUnits(amount, await usdcContract.decimals());
    const tx = await tokenSwapContract.swapUSDCForTokenA(amountWei);
    await tx.wait();
    alert("Swapped USDC for TokenA!");
    loadBalances();
  };

  return (
    <div style={{ textAlign: "center", padding: "20px" }}>
      <h1>Token Swap</h1>
      {account ? (
        <>
          <p><b>Connected:</b> {account}</p>
          <p><b>TokenA Balance:</b> {tokenABalance} ETH</p>
          <p><b>USDC Balance:</b> {usdcBalance} USDC</p>
          <p><b>Exchange Rate:</b> 1 ETH = {exchangeRate / 10**6} USDC</p>

          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Enter amount"
            style={{ marginRight: "10px" }}
          />

          <button onClick={approveTokenA}>Approve TokenA</button>
          <button onClick={approveUSDC} style={{ marginLeft: "10px" }}>Approve USDC</button>
          <br /><br />
          
          <button onClick={swapTokenAForUSDC}>Swap TokenA for USDC</button>
          <button onClick={swapUSDCForTokenA} style={{ marginLeft: "10px" }}>Swap USDC for TokenA</button>
        </>
      ) : (
        <button onClick={connectWallet}>Connect Wallet</button>
      )}
    </div>
  );
}

export default App;
