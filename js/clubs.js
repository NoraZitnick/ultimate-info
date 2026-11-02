/**
 * Club Teams page:
 *  - fills each [data-club-cards] list with the teams whose program and season
 *    (derived from their divisions) match the list's data attributes; data-league="joint"
 *    lists teams shared by both programs;
 *  - fills each [data-registration-links] list with that program's official pages.
 */
(() => {
  'use strict';

  const esc = Site.escapeHtml;

  function teamSeason(team) {
    return DIVISIONS[team.divisions[0]].season;
  }

  function clubCard(team, league) {
    return `
      <li>
        <a class="team-card team-card--${Site.teamColor(team)}" href="${Site.teamUrl(team)}">
          <span class="team-card__badges">${Site.genderBadge(team.gender)}</span>
          <span class="team-card__name">${esc(team.name)}</span>
          <span class="team-card__meta">${esc(team.ages)}</span>
        </a>
      </li>`;
  }

  document.querySelectorAll('[data-club-cards]').forEach((list) => {
    const { league, season } = list.dataset;
    // Shared teams get their own "joint" row instead of appearing under both programs.
    const isJoint = (team) => Site.teamOrgs(team).length > 1;
    const teams = league === 'joint'
      ? TEAMS.filter(isJoint)
      : Site.orgTeams(league).filter((team) => !isJoint(team));
    list.innerHTML = teams
      .filter((team) => teamSeason(team) === season)
      .map((team) => clubCard(team, league))
      .join('');
  });

  document.querySelectorAll('[data-registration-links]').forEach((list) => {
    list.innerHTML = LEAGUES[list.dataset.league].registration
      .map((link) => `<li><a href="${esc(link.url)}" target="_blank" rel="noopener">${esc(link.label)} ↗</a></li>`)
      .join('');
  });
})();
