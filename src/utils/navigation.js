/**
 * Go back one page inside the site. If the visitor arrived directly (shared link,
 * new tab), there is no in-site history, so go to `fallback` instead of leaving the site.
 * React Router stores the history index in `window.history.state.idx`.
 */
export function goBack(navigate, fallback = '/') {
  if ((window.history.state?.idx ?? 0) > 0) navigate(-1);
  else navigate(fallback);
}
