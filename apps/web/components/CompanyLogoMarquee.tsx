const technologies = [
  {
    name: "WordPress",
    logo: "/tech-logos/wordpress.png"
  },
  {
    name: "WooCommerce",
    logo: "/tech-logos/woocommerce.svg"
  },
  {
    name: "Elementor",
    logo: "/tech-logos/elementor.svg"
  },
  {
    name: "MyListing",
    logo: "/tech-logos/mylisting-isotype.png",
    variant: "split"
  },
  {
    name: "BuddyBoss",
    logo: "/tech-logos/buddyboss.svg"
  },
  {
    name: "LearnDash",
    logo: "/tech-logos/learndash.svg"
  },
  {
    name: "PHP",
    logo: "/tech-logos/php.svg"
  },
  {
    name: "JavaScript",
    logo: "/tech-logos/javascript.svg"
  },
  {
    name: "Python",
    logo: "/tech-logos/python.svg"
  }
];

export function CompanyLogoMarquee() {
  const marqueeItems = [...technologies, ...technologies];

  return (
    <section className="company-marquee" aria-label="Tecnologias que uso para desarrollar">
      <div className="company-marquee__track">
        {marqueeItems.map((technology, index) => (
          <span
            className="company-marquee__logo"
            data-variant={technology.variant}
            key={`${technology.name}-${index}`}
          >
            {technology.variant === "split" ? (
              <span className="company-marquee__split">
                <img src={technology.logo} alt="" loading="lazy" />
                <strong>{technology.name}</strong>
              </span>
            ) : (
              <img src={technology.logo} alt={technology.name} loading="lazy" />
            )}
          </span>
        ))}
      </div>
    </section>
  );
}
