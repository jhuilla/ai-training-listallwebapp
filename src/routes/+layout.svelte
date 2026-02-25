<script lang="ts">
  import '../app.css';
  import { page } from '$app/state';

  let { children } = $props();
</script>

<header>
  <div class="navbar-inner">
    <a href="/" class="brand">ListAll</a>
    <div class="nav-links">
      <a href="/" class="nav-link" class:active={page.url.pathname === '/'}>Home</a>
      <a href="/settings" class="nav-link" class:active={page.url.pathname === '/settings'}>Settings</a>
    </div>
  </div>
</header>

<main>
  {@render children()}
</main>

<style>
  header {
    position: sticky;
    top: 0;
    z-index: 50;
    background: white;
    border-bottom: 1px solid var(--color-border);
  }

  .navbar-inner {
    max-width: 1280px;
    margin: 0 auto;
    padding: 0 1.5rem;
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 2rem;
  }

  .brand {
    font-size: 1.25rem;
    font-weight: 700;
    color: var(--color-primary);
    text-decoration: none;
    letter-spacing: -0.02em;
    flex-shrink: 0;
  }

  .brand:hover {
    color: var(--color-primary-alt);
  }

  .nav-links {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }

  .nav-link {
    padding: 0.375rem 0.75rem;
    border-radius: 6px;
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--color-text-muted);
    text-decoration: none;
    transition: color 150ms ease, background-color 150ms ease;
  }

  .nav-link:hover {
    color: var(--color-text);
    background-color: var(--color-surface);
  }

  .nav-link.active {
    color: var(--color-primary);
    background-color: var(--color-surface);
    font-weight: 600;
  }

  main {
    max-width: 1280px;
    margin: 0 auto;
    padding: 2rem 1.5rem;
  }

  @media (max-width: 640px) {
    .navbar-inner {
      padding: 0 1rem;
      height: 56px;
    }

    main {
      padding: 1.5rem 1rem;
    }
  }
</style>
