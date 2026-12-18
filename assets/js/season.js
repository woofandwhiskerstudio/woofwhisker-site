// Seasonal looks for the paw trail and the button sprinkle.
//   December:            light snowfall + paw prints in the snow
//   October:             orange paws + pumpkins at the bottom of the page
//   November:            confetti + birthday cake (years since settings.foundedDate)
// Add ?season=december / halloween / november to the URL to preview one.

const SEASONS = {
  december: { snow: true, paws: ['#FFFFFF'], pawClass: 'is-snow', sprinkle: ['#FFFFFF', '#BFD5EE', '#8FB4DE', '#3B6EA8'] },
  halloween: { pumpkins: true, paws: ['rgba(226, 128, 40, .45)'], sprinkle: ['#E28028', '#F2B66D', '#6B3FA0', '#1A2433'] },
  november: {
    confetti: true,
    paws: ['rgba(59, 110, 168, .4)', 'rgba(46, 133, 130, .4)', 'rgba(242, 182, 109, .55)', 'rgba(214, 112, 150, .4)'],
    sprinkle: ['#3B6EA8', '#2E8582', '#F2B66D', '#D67096', '#8FB4DE'],
  },
};

export function getSeason(date = new Date()) {
  const forced = new URLSearchParams(location.search).get('season');
  if (forced && SEASONS[forced]) return SEASONS[forced];

  const month = date.getMonth(); // 0 = January
  if (month === 11) return SEASONS.december;
  if (month === 9) return SEASONS.halloween;
  if (month === 10) return SEASONS.november;
  return null;
}
