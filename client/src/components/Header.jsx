export default function Header() {
  return (
    <header className="shell-header">
      <div className="shell-header__brand">
        <span className="shell-header__mark" aria-hidden="true" />
        <div>
          <p className="shell-header__title">Meridian</p>
          <p className="shell-header__tagline">
            Notes &amp; market insights — MERN reference app
          </p>
        </div>
      </div>
      <a className="shell-header__skip" href="#main">
        Skip to content
      </a>
    </header>
  )
}
