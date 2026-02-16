// DOM Elements
const form = document.getElementById('registrationForm');
const successMessage = document.getElementById('successMessage');
const successTitle = document.getElementById('successTitle');
const successText = document.getElementById('successText');
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');
const searchInput = document.getElementById('searchInput');
const refreshBtn = document.getElementById('refreshBtn');
const racersTableBody = document.getElementById('racersTableBody');
const editIdInput = document.getElementById('editId');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');
const confirmModal = document.getElementById('confirmModal');
const confirmDeleteBtn = document.getElementById('confirmDelete');
const cancelDeleteBtn = document.getElementById('cancelDelete');

let deleteTargetId = null;

// Tab Navigation
tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const targetTab = btn.dataset.tab;
    
    // Remove active class from all
    tabBtns.forEach(b => b.classList.remove('active'));
    tabContents.forEach(c => c.classList.remove('active'));
    
    // Add active class to clicked
    btn.classList.add('active');
    document.getElementById(targetTab).classList.add('active');
    
    // Load data if switching to dashboard
    if (targetTab === 'dashboard') {
      loadRegistrations();
    }
  });
});

// CREATE - Form Submission
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const formData = new FormData(form);
  const data = {};
  
  for (let [key, value] of formData.entries()) {
    if (key !== 'terms') {
      data[key] = value;
    }
  }

  const editId = editIdInput.value;
  const isEditing = editId !== '';

  try {
    // Show loading state
    const btnText = submitBtn.querySelector('.btn-text');
    const originalText = btnText.textContent;
    btnText.textContent = isEditing ? '⏳ UPDATING...' : '⏳ REGISTERING...';
    submitBtn.style.background = 'linear-gradient(135deg, #666 0%, #888 100%)';
    submitBtn.disabled = true;

    let response;
    
    if (isEditing) {
      // UPDATE existing registration
      response = await fetch(`/api/registrations/${editId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } else {
      // CREATE new registration
      response = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    }

    const result = await response.json();

    if (result.success) {
      // Show success message
      successTitle.textContent = isEditing ? 'Updated Successfully!' : 'Registration Successful!';
      successText.textContent = isEditing 
        ? 'Your registration has been updated.' 
        : 'Get ready to race! Check your email for confirmation.';
      successMessage.classList.add('show');
      
      // Create celebration effect
      createConfetti();

      // Reset form
      setTimeout(() => {
        successMessage.classList.remove('show');
        form.reset();
        editIdInput.value = '';
        cancelBtn.style.display = 'none';
        btnText.textContent = '🏁 REGISTER NOW';
        submitBtn.style.background = 'linear-gradient(135deg, #ff6600 0%, #ff9900 100%)';
        submitBtn.disabled = false;
        
        // Reload dashboard if it's active
        if (document.getElementById('dashboard').classList.contains('active')) {
          loadRegistrations();
        }
      }, 3000);
    } else {
      throw new Error(result.message);
    }

  } catch (error) {
    console.error('Operation error:', error);
    alert(isEditing ? 'Update failed. Please try again.' : 'Registration failed. Please try again.');
    
    // Reset button
    const btnText = submitBtn.querySelector('.btn-text');
    btnText.textContent = isEditing ? '💾 UPDATE REGISTRATION' : '🏁 REGISTER NOW';
    submitBtn.style.background = 'linear-gradient(135deg, #ff6600 0%, #ff9900 100%)';
    submitBtn.disabled = false;
  }
});

// Cancel Edit
cancelBtn.addEventListener('click', () => {
  form.reset();
  editIdInput.value = '';
  cancelBtn.style.display = 'none';
  const btnText = submitBtn.querySelector('.btn-text');
  btnText.textContent = '🏁 REGISTER NOW';
});

// READ - Load All Registrations
async function loadRegistrations(searchQuery = '') {
  try {
    const url = searchQuery 
      ? `/api/search?query=${encodeURIComponent(searchQuery)}`
      : '/api/registrations';
    
    const response = await fetch(url);
    const result = await response.json();

    if (result.success) {
      displayRegistrations(result.data);
      updateStats(result.data);
    }
  } catch (error) {
    console.error('Error loading registrations:', error);
    racersTableBody.innerHTML = '<tr><td colspan="8" class="no-data">Error loading data. Please refresh.</td></tr>';
  }
}

// Display Registrations in Table
function displayRegistrations(registrations) {
  if (registrations.length === 0) {
    racersTableBody.innerHTML = '<tr><td colspan="8" class="no-data">No registrations found. 🏁</td></tr>';
    return;
  }

  racersTableBody.innerHTML = registrations.map(reg => `
    <tr>
      <td>#${reg.id}</td>
      <td>${reg.firstName} ${reg.lastName}</td>
      <td>${reg.email}</td>
      <td>${reg.phone}</td>
      <td>${reg.bikeModel}</td>
      <td>${capitalizeFirst(reg.experience)}</td>
      <td>${capitalizeFirst(reg.category)}</td>
      <td>
        <div class="action-buttons">
          <button class="action-btn view-btn" onclick="viewRegistration(${reg.id})">👁️ View</button>
          <button class="action-btn edit-btn" onclick="editRegistration(${reg.id})">✏️ Edit</button>
          <button class="action-btn delete-btn" onclick="deleteRegistration(${reg.id}, '${reg.firstName} ${reg.lastName}')">🗑️ Delete</button>
        </div>
      </td>
    </tr>
  `).join('');
}

// Update Dashboard Stats
function updateStats(registrations) {
  document.getElementById('totalRacers').textContent = registrations.length;
  
  const proCount = registrations.filter(r => 
    r.category === 'pro' || r.experience === 'professional'
  ).length;
  document.getElementById('proRacers').textContent = proCount;
  
  const amateurCount = registrations.filter(r => 
    r.category === 'amateur' || r.experience === 'beginner'
  ).length;
  document.getElementById('amateurRacers').textContent = amateurCount;
}

// VIEW - View Single Registration
async function viewRegistration(id) {
  try {
    const response = await fetch(`/api/registrations/${id}`);
    const result = await response.json();

    if (result.success) {
      const reg = result.data;
      alert(`
🏍️ RACER DETAILS
━━━━━━━━━━━━━━━━━━━━
Name: ${reg.firstName} ${reg.lastName}
Email: ${reg.email}
Phone: ${reg.phone}
Age: ${reg.age}
Bike Model: ${reg.bikeModel}
Experience: ${capitalizeFirst(reg.experience)}
Category: ${capitalizeFirst(reg.category)}
Registered: ${new Date(reg.registeredAt).toLocaleString()}
${reg.updatedAt ? `Updated: ${new Date(reg.updatedAt).toLocaleString()}` : ''}
      `);
    }
  } catch (error) {
    console.error('Error viewing registration:', error);
    alert('Error loading registration details.');
  }
}

// UPDATE - Edit Registration
async function editRegistration(id) {
  try {
    const response = await fetch(`/api/registrations/${id}`);
    const result = await response.json();

    if (result.success) {
      const reg = result.data;
      
      // Fill form with existing data
      document.getElementById('firstName').value = reg.firstName;
      document.getElementById('lastName').value = reg.lastName;
      document.getElementById('email').value = reg.email;
      document.getElementById('phone').value = reg.phone;
      document.getElementById('age').value = reg.age;
      document.getElementById('bikeModel').value = reg.bikeModel;
      document.getElementById('experience').value = reg.experience;
      document.getElementById('category').value = reg.category;
      document.getElementById('terms').checked = true;
      
      editIdInput.value = id;
      cancelBtn.style.display = 'block';
      
      // Update button text
      const btnText = submitBtn.querySelector('.btn-text');
      btnText.textContent = '💾 UPDATE REGISTRATION';
      
      // Switch to register tab
      document.querySelector('[data-tab="register"]').click();
      
      // Scroll to form
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  } catch (error) {
    console.error('Error loading registration for edit:', error);
    alert('Error loading registration. Please try again.');
  }
}

// DELETE - Delete Registration (Show Confirmation)
function deleteRegistration(id, name) {
  deleteTargetId = id;
  document.getElementById('deleteDetail').textContent = `${name} (ID: #${id})`;
  confirmModal.classList.add('show');
}

// Confirm Delete
confirmDeleteBtn.addEventListener('click', async () => {
  if (!deleteTargetId) return;

  try {
    const response = await fetch(`/api/registrations/${deleteTargetId}`, {
      method: 'DELETE'
    });

    const result = await response.json();

    if (result.success) {
      confirmModal.classList.remove('show');
      
      // Show success message
      successTitle.textContent = 'Deleted Successfully!';
      successText.textContent = 'Registration has been removed.';
      successMessage.classList.add('show');
      
      setTimeout(() => {
        successMessage.classList.remove('show');
        loadRegistrations();
      }, 2000);
    } else {
      throw new Error(result.message);
    }
  } catch (error) {
    console.error('Error deleting registration:', error);
    alert('Delete failed. Please try again.');
  }

  deleteTargetId = null;
});

// Cancel Delete
cancelDeleteBtn.addEventListener('click', () => {
  confirmModal.classList.remove('show');
  deleteTargetId = null;
});

// Search Functionality
searchInput.addEventListener('input', (e) => {
  const query = e.target.value.trim();
  loadRegistrations(query);
});

// Refresh Button
refreshBtn.addEventListener('click', () => {
  searchInput.value = '';
  loadRegistrations();
});

// Helper Functions
function capitalizeFirst(str) {
  return str.charAt(0).toUpperCase() + str.slice(1).replace('-', ' ');
}

// Confetti Effect
function createConfetti() {
  const colors = ['#ff6600', '#ffcc00', '#00ff88', '#0099ff', '#ff3366'];
  const confettiCount = 50;

  for (let i = 0; i < confettiCount; i++) {
    setTimeout(() => {
      const confetti = document.createElement('div');
      confetti.style.position = 'fixed';
      confetti.style.left = Math.random() * 100 + 'vw';
      confetti.style.top = '-10px';
      confetti.style.width = '10px';
      confetti.style.height = '10px';
      confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
      confetti.style.zIndex = '9999';
      confetti.style.pointerEvents = 'none';
      confetti.style.animation = `confettiFall ${2 + Math.random() * 2}s linear forwards`;

      document.body.appendChild(confetti);
      setTimeout(() => confetti.remove(), 4000);
    }, i * 30);
  }
}

// Add confetti animation
const style = document.createElement('style');
style.textContent = `
  @keyframes confettiFall {
    to {
      transform: translateY(100vh) rotate(${Math.random() * 360}deg);
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);

// Input Animation Effects
const inputs = document.querySelectorAll('input, select');
inputs.forEach(input => {
  input.addEventListener('focus', function() {
    this.parentElement.style.transform = 'scale(1.02)';
  });

  input.addEventListener('blur', function() {
    this.parentElement.style.transform = 'scale(1)';
  });
});

// Make functions globally accessible
window.viewRegistration = viewRegistration;
window.editRegistration = editRegistration;
window.deleteRegistration = deleteRegistration;

// Load registrations when page loads
window.addEventListener('load', () => {
  console.log('🏍️ Bike Racing Registration System Ready!');
});