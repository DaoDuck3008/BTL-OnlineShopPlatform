// =============================================
// main.js — Client-side JavaScript
// =============================================

document.addEventListener('DOMContentLoaded', () => {

  // --- Auto-hide alerts sau 4 giây ---
  const alerts = document.querySelectorAll('.alert');
  alerts.forEach(alert => {
    setTimeout(() => {
      alert.style.transition = 'opacity 0.5s';
      alert.style.opacity = '0';
      setTimeout(() => alert.remove(), 500);
    }, 4000);
  });

  // --- Active nav link ---
  const navLinks = document.querySelectorAll('.nav-link, .sidebar-link');
  navLinks.forEach(link => {
    if (link.href === window.location.href) {
      link.classList.add('active');
    }
  });

  // --- Xác nhận trước khi xoá ---
  const deleteForms = document.querySelectorAll('form[data-confirm]');
  deleteForms.forEach(form => {
    form.addEventListener('submit', (e) => {
      const msg = form.dataset.confirm || 'Bạn có chắc chắn muốn xoá?';
      if (!confirm(msg)) e.preventDefault();
    });
  });

  // --- Theme Toggle logic ---
  const themeToggleDarkIcon = document.getElementById('theme-toggle-dark-icon');
  const themeToggleLightIcon = document.getElementById('theme-toggle-light-icon');
  const themeToggleBtn = document.getElementById('theme-toggle');

  if (themeToggleBtn && themeToggleDarkIcon && themeToggleLightIcon) {
    // Initial icon state
    if (document.documentElement.classList.contains('dark')) {
      themeToggleLightIcon.classList.remove('hidden');
      themeToggleDarkIcon.classList.add('hidden');
    } else {
      themeToggleDarkIcon.classList.remove('hidden');
      themeToggleLightIcon.classList.add('hidden');
    }

    themeToggleBtn.addEventListener('click', function() {
      console.log('Theme toggle clicked. Current theme:', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
      
      // Toggle icons
      themeToggleDarkIcon.classList.toggle('hidden');
      themeToggleLightIcon.classList.toggle('hidden');

      // Toggle theme
      if (document.documentElement.classList.contains('dark')) {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('color-theme', 'light');
        console.log('Switched to light mode');
      } else {
        document.documentElement.classList.add('dark');
        localStorage.setItem('color-theme', 'dark');
        console.log('Switched to dark mode');
      }
    });
  }

  // --- User Dropdown ---
  const userBtn = document.getElementById('user-menu-button');
  const userDropdown = document.getElementById('user-menu-dropdown');
  const userArrow = document.getElementById('user-menu-arrow');

  if (userBtn && userDropdown) {
    userBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      userDropdown.classList.toggle('hidden');
      if (userArrow) {
        userArrow.style.transform = userDropdown.classList.contains('hidden') ? 'rotate(0deg)' : 'rotate(180deg)';
      }
    });

    // Đóng dropdown khi click ra ngoài
    document.addEventListener('click', (e) => {
      if (!userDropdown.classList.contains('hidden') && !userDropdown.contains(e.target) && !userBtn.contains(e.target)) {
        userDropdown.classList.add('hidden');
        if (userArrow) userArrow.style.transform = 'rotate(0deg)';
      }
    });
  }

});
