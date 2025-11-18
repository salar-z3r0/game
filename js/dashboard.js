import { supabase, getCurrentUser, getUserProfile, updateUserBalance, createTransaction, getUserTransactions } from './supabase.js';
import { initTheme, setupThemeToggle } from './theme.js';

let currentUser = null;
let userProfile = null;

document.addEventListener('DOMContentLoaded', async () => {
  initTheme();
  setupThemeToggle();

  currentUser = await getCurrentUser();

  if (!currentUser) {
    window.location.href = '/login.html';
    return;
  }

  userProfile = await getUserProfile(currentUser.id);

  if (!userProfile) {
    window.location.href = '/login.html';
    return;
  }

  displayUserInfo();
  displayBalances();
  await displayTransactions();

  document.getElementById('logoutBtn').addEventListener('click', handleLogout);
  document.getElementById('depositBtn').addEventListener('click', () => openModal('depositModal'));
  document.getElementById('withdrawBtn').addEventListener('click', () => openModal('withdrawModal'));

  document.querySelectorAll('.modal-close').forEach(btn => {
    btn.addEventListener('click', closeModals);
  });

  document.getElementById('depositForm').addEventListener('submit', handleDeposit);
  document.getElementById('withdrawForm').addEventListener('submit', handleWithdraw);
});

function displayUserInfo() {
  const userDisplay = document.getElementById('userDisplay');
  if (userDisplay) {
    userDisplay.textContent = userProfile.username;
  }
}

function displayBalances() {
  const mainBalance = document.getElementById('mainBalance');
  const bonusBalance = document.getElementById('bonusBalance');

  if (mainBalance) {
    mainBalance.textContent = `$${parseFloat(userProfile.balance).toFixed(2)}`;
  }

  if (bonusBalance) {
    bonusBalance.textContent = `$${parseFloat(userProfile.bonus_balance).toFixed(2)}`;
  }
}

async function displayTransactions() {
  const transactions = await getUserTransactions(currentUser.id);
  const transactionsList = document.getElementById('transactionsList');

  if (!transactionsList) return;

  if (transactions.length === 0) {
    transactionsList.innerHTML = `
      <div class="empty-state">
        <p>No transactions yet</p>
        <a href="/games.html" class="btn btn-primary">Start Playing</a>
      </div>
    `;
    return;
  }

  transactionsList.innerHTML = transactions.map(transaction => {
    const amount = parseFloat(transaction.amount);
    const isPositive = ['deposit', 'win', 'bonus'].includes(transaction.type);
    const sign = isPositive ? '+' : '-';
    const amountClass = isPositive ? 'positive' : 'negative';

    return `
      <div class="transaction-item">
        <div class="transaction-info">
          <span class="transaction-type">${transaction.type}</span>
          <span class="transaction-date">${new Date(transaction.created_at).toLocaleDateString()}</span>
        </div>
        <span class="transaction-amount ${amountClass}">${sign}$${Math.abs(amount).toFixed(2)}</span>
      </div>
    `;
  }).join('');
}

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('active');
  }
}

function closeModals() {
  document.querySelectorAll('.modal').forEach(modal => {
    modal.classList.remove('active');
  });
}

async function handleDeposit(e) {
  e.preventDefault();

  const amount = parseFloat(document.getElementById('depositAmount').value);

  if (amount < 10) {
    alert('Minimum deposit is $10');
    return;
  }

  try {
    const newBalance = parseFloat(userProfile.balance) + amount;
    await updateUserBalance(currentUser.id, newBalance, userProfile.bonus_balance);
    await createTransaction(currentUser.id, 'deposit', amount, 'Deposit to wallet');

    userProfile.balance = newBalance;
    displayBalances();
    await displayTransactions();

    closeModals();
    document.getElementById('depositForm').reset();
    alert(`Successfully deposited $${amount.toFixed(2)}`);
  } catch (error) {
    alert('Deposit failed. Please try again.');
  }
}

async function handleWithdraw(e) {
  e.preventDefault();

  const amount = parseFloat(document.getElementById('withdrawAmount').value);
  const currentBalance = parseFloat(userProfile.balance);

  if (amount < 10) {
    alert('Minimum withdrawal is $10');
    return;
  }

  if (amount > currentBalance) {
    alert('Insufficient balance');
    return;
  }

  try {
    const newBalance = currentBalance - amount;
    await updateUserBalance(currentUser.id, newBalance, userProfile.bonus_balance);
    await createTransaction(currentUser.id, 'withdrawal', amount, 'Withdrawal from wallet');

    userProfile.balance = newBalance;
    displayBalances();
    await displayTransactions();

    closeModals();
    document.getElementById('withdrawForm').reset();
    alert(`Successfully withdrew $${amount.toFixed(2)}`);
  } catch (error) {
    alert('Withdrawal failed. Please try again.');
  }
}

async function handleLogout() {
  await supabase.auth.signOut();
  window.location.href = '/';
}