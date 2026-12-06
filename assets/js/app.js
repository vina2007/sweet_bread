
const money = n => new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0
}).format(n);

function getCart() {
  try {
    return JSON.parse(localStorage.getItem('sweetBreadCart') || '[]');
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem('sweetBreadCart', JSON.stringify(cart));
  updateCartCount();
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


  document.querySelectorAll('[data-cart-count]').forEach(el => {
    el.textContent = count;
  });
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
    cart.push({
      name,
      price,
      qty: 1
    });
  }

  saveCart(cart);
  showToast(`${name} ditambahkan ke keranjang.`);
}

document.addEventListener('DOMContentLoaded', () => {

  updateCartCount(true);

  // MENU NAVBAR MOBILE
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav-links');

  toggle?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });

  
  // TAMBAH PRODUK KE KERANJANG
  document.querySelectorAll('[data-add]').forEach(btn => {
    btn.addEventListener('click', () => {
      animateProductToCart(btn);

      addToCart(
        btn.dataset.add,
        Number(btn.dataset.price)
      );
    });
  });

      addToCart(
        
function animateProductToCart(button) {
  const image = button.closest('.product-card')?.querySelector('.product-image');
  const cart = document.querySelector('.cart-link');

  if (!image || !cart) return;

  const imageRect = image.getBoundingClientRect();
  const cartRect = cart.getBoundingClientRect();

  const flyingImage = image.cloneNode(true);

  flyingImage.style.position = 'fixed';
  flyingImage.style.left = `${imageRect.left}px`;
  flyingImage.style.top = `${imageRect.top}px`;
  flyingImage.style.width = `${imageRect.width}px`;
  flyingImage.style.height = `${imageRect.height}px`;
  flyingImage.style.objectFit = 'cover';
  flyingImage.style.borderRadius = '14px';
  flyingImage.style.zIndex = '9999';
  flyingImage.style.pointerEvents = 'none';

  document.body.appendChild(flyingImage);

  const x = cartRect.left + cartRect.width / 2 - imageRect.left;
  const y = cartRect.top + cartRect.height / 2 - imageRect.top;

  const animation = flyingImage.animate([
    {
      transform: 'translate(0, 0) scale(1)',
      opacity: 1
    },
    {
      transform: `translate(${x * 0.5}px, ${y * 0.5 - 90}px) scale(.7)`,
      opacity: 0.9,
      offset: 0.55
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

        btn.dataset.add,
        Number(btn.dataset.price)
      );
    });
  });

  // FILTER KATEGORI PRODUK
  document.querySelectorAll('[data-filter]').forEach(btn => {
    btn.addEventListener('click', () => {

      document.querySelectorAll('[data-filter]').forEach(b => {
        b.classList.remove('active');
      });

      btn.classList.add('active');

      const term = btn.dataset.filter;

      document.querySelectorAll('[data-category]').forEach(card => {
        card.hidden = term !== 'all' && card.dataset.category !== term;
      });

    });
  });

  // HITUNG TOTAL PEMESANAN
  const productSelect = document.querySelector('#product');
  const qtyInput = document.querySelector('#quantity');
  const totalEl = document.querySelector('[data-order-total]');

  function updateTotal() {
    if (!productSelect || !totalEl) return;

    const price = Number(
      productSelect.selectedOptions[0]?.dataset.price || 0
    );

    const qty = Math.max(1, Number(qtyInput.value) || 1);

    totalEl.textContent = money(price * qty);
  }

  productSelect?.addEventListener('change', updateTotal);
  qtyInput?.addEventListener('input', updateTotal);

  updateTotal();

  // FORM PEMESANAN
  const orderForm = document.querySelector('#order-form');

  orderForm?.addEventListener('submit', e => {
    e.preventDefault();

    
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
      .after(errorMessage);
  }

  errorMessage.textContent =
    'Mohon periksa kembali data pesanan. Masih ada bagian yang belum diisi dengan benar.';

  return;
}

orderForm.querySelector('.form-error')?.remove();


    setTimeout(() => {

      const name = orderForm.querySelector('#customer-name').value.trim();

      const product = productSelect.selectedOptions[0].textContent;

      const qty = Math.max(1, Number(qtyInput.value) || 1);

      document.querySelector('[data-success-name]').textContent = name;

      document.querySelector('[data-success-order]').textContent =
        `${qty} × ${product}`;

      document.querySelector('.modal-backdrop').classList.add('show');

      button.disabled = false;
      button.innerHTML = old;

      localStorage.removeItem('sweetBreadCart');
      updateCartCount(true);

      orderForm.reset();
      updateTotal();

    }, 850);
  });

  // TUTUP MODAL PEMESANAN
  document.querySelector('[data-close-modal]')?.addEventListener('click', () => {
    document.querySelector('.modal-backdrop').classList.remove('show');
  });

  // FORM KONTAK
  const contactForm = document.querySelector('#contact-form');

  contactForm?.addEventListener('submit', e => {
    e.preventDefault();

    if (!contactForm.reportValidity()) return;

    contactForm.reset();

    showToast(
      'Pesan berhasil disiapkan. Terima kasih sudah menghubungi kami!'
    );
  });

});
