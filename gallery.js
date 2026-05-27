document.addEventListener("DOMContentLoaded", () => {

    const gallery = document.getElementById("galleryScroll");

    const scrollAmount = gallery.clientWidth * 0.6;

    document.querySelector(".scroll-btn.right").addEventListener("click", () => {
        gallery.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    });
    
    document.querySelector(".scroll-btn.left").addEventListener("click", () => {
        gallery.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    });

    const images = document.querySelectorAll(".gallery-thumb");

    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightboxImg");

    let currentIndex = 0;

    images.forEach((img, index) => {
        img.addEventListener("click", () => {
            currentIndex = index;
            showImage();
            lightbox.style.display = "flex";
        });
    });

    function showImage() {
        lightboxImg.src = images[currentIndex].src;
    }

    document.querySelector(".close").addEventListener("click", () => {
        lightbox.style.display = "none";
    });

    document.querySelector(".lightbox-btn.next").addEventListener("click", () => {
        currentIndex = (currentIndex + 1) % images.length;
        showImage();
    });

    document.querySelector(".lightbox-btn.prev").addEventListener("click", () => {
        currentIndex = (currentIndex - 1 + images.length) % images.length;
        showImage();
    });

});