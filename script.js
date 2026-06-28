/*tienda*/
const slider = document.querySelector('.merch-slider');
const nextBtn = document.querySelector('.next');
const prevBtn = document.querySelector('.prev');

if (slider && nextBtn && prevBtn) {

    nextBtn.addEventListener('click', () => {
        slider.scrollBy({
            left: slider.clientWidth,
            behavior: 'smooth'
        });
    });

    prevBtn.addEventListener('click', () => {
        slider.scrollBy({
            left: -slider.clientWidth,
            behavior: 'smooth'
        });
    });
}

/*menu*/
const botonMenu = document.querySelector('.menu-toggle');
const menu = document.querySelector('nav ul');

if (botonMenu && menu) {
    botonMenu.addEventListener('click', () => {
        menu.classList.toggle('active');
    });
}