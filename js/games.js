import { supabase, getCurrentUser, getUserProfile, updateUserBalance, createTransaction } from './supabase.js';
import { initTheme, setupThemeToggle } from './theme.js';

let currentUser = null;
let userProfile = null;
let isSpinning = false;

document.addEventListener('DOMContentLoaded', async () => {
  initTheme();
  setupThemeToggle();

  currentUser = await getCurrentUser();

  if (currentUser) {
    userProfile = await getUserProfile(currentUser.id);
    showAuthenticatedUI();
  }

  setupBetControls();
  setupSpinButton();
});

function showAuthenticatedUI() {
  const authButtons = document.getElementById('authButtons');
  const userButtons = document.getElementById('userButtons');

  if (authButtons) authButtons.style.display = 'none';
  if (userButtons) userButtons.style.display = 'flex';

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', handleLogout);
  }

  const spinInfo = document.querySelector('.spin-info');
  if (spinInfo && userProfile) {
    spinInfo.textContent = `Balance: $${parseFloat(userProfile.balance + userProfile.bonus_balance).toFixed(2)}`;
  }
}

function setupBetControls() {
  const betAmountInput = document.getElementById('betAmount');
  const currentBetSpan = document.getElementById('currentBet');

  if (betAmountInput && currentBetSpan) {
    betAmountInput.addEventListener('input', (e) => {
      currentBetSpan.textContent = e.target.value;
    });
  }
}

function setupSpinButton() {
  const spinBtn = document.getElementById('spinBtn');
  if (spinBtn) {
    spinBtn.addEventListener('click', handleSpin);
  }
}

async function handleSpin() {
  if (!currentUser || !userProfile) {
    alert('Please login to play!');
    window.location.href = '/login.html';
    return;
  }

  if (isSpinning) return;

  const betAmount = parseFloat(document.getElementById('betAmount').value);
  const totalBalance = parseFloat(userProfile.balance) + parseFloat(userProfile.bonus_balance);

  if (betAmount > totalBalance) {
    alert('Insufficient balance!');
    return;
  }

  if (betAmount < 1 || betAmount > 50) {
    alert('Bet must be between $1 and $50');
    return;
  }

  isSpinning = true;
  const spinBtn = document.getElementById('spinBtn');
  spinBtn.disabled = true;
  spinBtn.textContent = 'SPINNING...';

  const multipliers = [2, 5, 10, 25, 50, 100];
  const randomMultiplier = multipliers[Math.floor(Math.random() * multipliers.length)];
  const winAmount = betAmount * randomMultiplier;

  const wheelSvg = document.getElementById('wheelSvg');
  const rotations = 5;
  const segmentAngle = 60;
  const multiplierAngles = {
    100: 0,
    50: 60,
    25: 120,
    10: 180,
    5: 240,
    2: 300
  };

  const targetAngle = multiplierAngles[randomMultiplier];
  const finalRotation = rotations * 360 + targetAngle;

  wheelSvg.style.transition = 'transform 3s cubic-bezier(0.25, 0.1, 0.25, 1)';
  wheelSvg.style.transform = `rotate(${finalRotation}deg)`;

  let newMainBalance = parseFloat(userProfile.balance);
  let newBonusBalance = parseFloat(userProfile.bonus_balance);

  if (newBonusBalance >= betAmount) {
    newBonusBalance -= betAmount;
  } else {
    const remaining = betAmount - newBonusBalance;
    newBonusBalance = 0;
    newMainBalance -= remaining;
  }

  newMainBalance += winAmount;

  setTimeout(async () => {
    try {
      await updateUserBalance(currentUser.id, newMainBalance, newBonusBalance);
      await createTransaction(currentUser.id, 'win', winAmount, `Spin wheel - ${randomMultiplier}x multiplier`);

      userProfile.balance = newMainBalance;
      userProfile.bonus_balance = newBonusBalance;

      alert(`Congratulations! You won ${randomMultiplier}x - $${winAmount.toFixed(2)}!`);

      const spinInfo = document.querySelector('.spin-info');
      if (spinInfo) {
        spinInfo.textContent = `Balance: $${(newMainBalance + newBonusBalance).toFixed(2)}`;
      }

      wheelSvg.style.transition = 'none';
      wheelSvg.style.transform = 'rotate(0deg)';
    } catch (error) {
      alert('Error processing win. Please contact support.');
      console.error(error);
    }

    isSpinning = false;
    spinBtn.disabled = false;
    spinBtn.innerHTML = 'SPIN ($<span id="currentBet">' + betAmount + '</span>)';
  }, 3000);
}

async function handleLogout() {
  await supabase.auth.signOut();
  window.location.href = '/';
}