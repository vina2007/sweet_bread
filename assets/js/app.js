
const money = n => new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0
}).format(n);

// ================================
// KERANJANG
// ================================

function getCart() {
  try {
    return JSON.parse(localStorage.getItem('sweetBreadCart') || '[]');
  } catch {
    return [];
  }
}

function updateCartCount(animate = false) {
  const count = getCart().reduce((sum, item) => sum + item.qty, 0);

  document.querySelectorAll('[data-cart-count]').forEach(el => {
    el.textContent = count;

    if (animate) {
      el.classList.remove('bump');
      void el.offsetWidth;
      el.classList.add('bump');
    }
  });
}

function saveCart(cart) {
  localStorage.setItem('sweetBreadCart', JSON.stringify(cart));
  updateCartCount(true);
}

function showToast(message) {
  let toast = document.querySelector('.toast');

  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.add('show');

  clearTimeout(window.toastTimer);

  window.toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2600);
}

function addToCart(name, price) {
  const cart = getCart();
  const found = cart.find(item => item.name === name);

  if (found) {
    found.qty += 1;
  } else {
    cart.push({ name, price, qty: 1 });
  }

  saveCart(cart);
  showToast(`${name} ditambahkan ke keranjang.`);
}

// ================================
// ANIMASI ARC PRODUK KE KERANJANG
// ================================

function animateProductToCart(button) {
  const image = button.closest('.product-card')
    ?.querySelector('.product-image');

  const cart = document.querySelector('.cart-link');

  if (!image || !cart || !image.animate) return;

  const imageRect = image.getBoundingClientRect();
  const cartRect = cart.getBoundingClientRect();

  const flyingImage = image.cloneNode(true);

  Object.assign(flyingImage.style, {
    position: 'fixed',
    left: `${imageRect.left}px`,
    top: `${imageRect.top}px`,
    width: `${imageRect.width}px`,
    height: `${imageRect.height}px`,
    objectFit: 'cover',
    borderRadius: '14px',
    zIndex: '9999',
    pointerEvents: 'none'
  });

  document.body.appendChild(flyingImage);

  const x = cartRect.left + cartRect.width / 2 - imageRect.left;
  const y = cartRect.top + cartRect.height / 2 - imageRect.top;

  const animation = flyingImage.animate([
    {
      transform: 'translate(0, 0) scale(1)',
      opacity: 1
    },
    {
      transform: `translate(${x * .5}px, ${y * .5 - 90}px) scale(.7)`,
      opacity: .9,
      offset: .55
    },
    {
      transform: `translate(${x}px, ${y}px) scale(.1)`,
      opacity: 0
    }
  ], {
    duration: 650,
    easing: 'cubic-bezier(.2,.8,.3,1)'
  });

  animation.onfinish = () => flyingImage.remove();
}

// ================================
// MODAL PEMESANAN
// ================================

function openSuccessModal(name, product, qty, method, total) {
  const backdrop = document.querySelector('.modal-backdrop');

  if (!backdrop) return;

  const nameEl = document.querySelector('[data-success-name]');
  const orderEl = document.querySelector('[data-success-order]');

  if (nameEl) nameEl.textContent = name;

  if (orderEl) {
    orderEl.textContent =
      `${qty} × ${product} | ${method} | Total ${money(total)}`;
  }

  backdrop.classList.add('show');
  document.body.style.overflow = 'hidden';
}

function closeSuccessModal() {
  const backdrop = document.querySelector('.modal-backdrop');

  backdrop?.classList.remove('show');
  document.body.style.overflow = '';
}

// ================================
// SAAT HALAMAN SELESAI DIMUAT
// ================================

document.addEventListener('DOMContentLoaded', () => {

  updateCartCount();

  // MENU NAVBAR MOBILE
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav-links');

  toggle?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });

  // ANTICIPATION: ISYARAT SEBELUM PRODUK DITAMBAHKAN
const cartLink = document.querySelector('.cart-link');

document.querySelectorAll('[data-add]').forEach(button => {
  button.addEventListener('pointerenter', () => {
    if (!cartLink) return;

    cartLink.classList.remove('anticipate');
    void cartLink.offsetWidth;
    cartLink.classList.add('anticipate');
  });

  button.addEventListener('focus', () => {
    if (!cartLink) return;

    cartLink.classList.remove('anticipate');
    void cartLink.offsetWidth;
    cartLink.classList.add('anticipate');
  });
});
  
  // TAMBAH PRODUK KE KERANJANG
  document.querySelectorAll('[data-add]').forEach(button => {
    button.addEventListener('click', () => {
      animateProductToCart(button);

      addToCart(
        button.dataset.add,
        Number(button.dataset.price)
      );
    });
  });

  // FILTER KATEGORI PRODUK
  document.querySelectorAll('[data-filter]').forEach(button => {
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-filter]').forEach(item => {
        item.classList.remove('active');
      });

      button.classList.add('active');

      const term = button.dataset.filter;

      document.querySelectorAll('[data-category]').forEach(card => {
        card.hidden = term !== 'all' &&
          card.dataset.category !== term;
      });
    });
  });

  // ================================
  // HITUNG TOTAL PEMESANAN
  // ================================

  const productSelect = document.querySelector('#product');
  const qtyInput = document.querySelector('#quantity');
  const totalEl = document.querySelector('[data-order-total]');

  function updateTotal() {
    if (!productSelect || !qtyInput || !totalEl) return;

    const price = Number(
      productSelect.selectedOptions[0]?.dataset.price || 0
    );

    const qty = Math.max(1, Number(qtyInput.value) || 1);

    totalEl.textContent = money(price * qty);
  }

  productSelect?.addEventListener('change', updateTotal);
  qtyInput?.addEventListener('input', updateTotal);

  updateTotal();

  // ================================
  // FORM PEMESANAN
  // ================================

  const orderForm = document.querySelector('#order-form');

  orderForm?.addEventListener('submit', event => {
    event.preventDefault();

    if (!orderForm.checkValidity()) {
      orderForm.reportValidity();

      const invalidField = orderForm.querySelector(':invalid');

      if (invalidField) {
        invalidField.classList.remove('field-shake');
        void invalidField.offsetWidth;
        invalidField.classList.add('field-shake');

        invalidField.addEventListener('animationend', () => {
          invalidField.classList.remove('field-shake');
        }, { once: true });

        invalidField.focus();
      }

      let errorMessage = orderForm.querySelector('.form-error');

      if (!errorMessage) {
        errorMessage = document.createElement('p');
        errorMessage.className = 'form-error';
        errorMessage.setAttribute('role', 'alert');

        orderForm.querySelector('.content-title')
          ?.after(errorMessage);
      }

      errorMessage.textContent =
        'Mohon periksa kembali data pesanan kamu.';

      return;
    }

    orderForm.querySelector('.form-error')?.remove();

    const submitButton = orderForm.querySelector(
      'button[type="submit"]'
    );

    const oldButtonContent = submitButton.innerHTML;

    const name = document.querySelector('#customer-name')
      .value.trim();

    const product = productSelect.selectedOptions[0].textContent;

    const qty = Number(qtyInput.value);

    const method = document.querySelector('#method').value;

    const price = Number(
      productSelect.selectedOptions[0].dataset.price
    );

    const total = price * qty;

    // Animasi loading
    submitButton.disabled = true;
    submitButton.innerHTML =
      '<span class="spinner"></span> Memproses pesanan...';

    // Simulasi proses pemesanan
    setTimeout(() => {

      // Tampilkan modal berhasil
      openSuccessModal(name, product, qty, method, total);

      // Kosongkan keranjang
      localStorage.removeItem('sweetBreadCart');
      updateCartCount(true);

      // Kembalikan tombol dan form
      submitButton.disabled = false;
      submitButton.innerHTML = oldButtonContent;

      orderForm.reset();
      updateTotal();

    }, 850);
  });

  // ================================
  // TUTUP MODAL
  // ================================

  document.querySelector('[data-close-modal]')
    ?.addEventListener('click', closeSuccessModal);

  document.querySelector('.modal-backdrop')
    ?.addEventListener('click', event => {
      if (event.target.classList.contains('modal-backdrop')) {
        closeSuccessModal();
      }
    });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeSuccessModal();
    }
  });

  // ================================
  // FORM KONTAK
  // ================================

  const contactForm = document.querySelector('#contact-form');

  contactForm?.addEventListener('submit', event => {
    event.preventDefault();

    if (!contactForm.reportValidity()) return;

    contactForm.reset();

    showToast(
      'Pesan berhasil disiapkan. Terima kasih sudah menghubungi kami!'
    );
  });

});
