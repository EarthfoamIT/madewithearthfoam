// Google Apps Script for the "sleep" easter egg. It emails you when a
// visitor finds it. api/ping.js on Vercel calls it; visitors never see it.
//
// Setup (about 5 minutes):
//  1. Go to https://script.google.com, signed in as the Google account that
//     should get the emails. New project. Name it "Sleep egg".
//  2. Replace everything in Code.gs with this file.
//  3. Set SECRET below to a long random string. The same string goes in
//     Vercel as SLEEP_EGG_SECRET.
//  4. Deploy → New deployment → type "Web app".
//       Execute as: Me
//       Who has access: Anyone
//     Deploy, allow the permissions it asks for (send email as you), and
//     copy the Web app URL (ends in /exec).
//  5. In Vercel → Project → Settings → Environment Variables, add
//       SLEEP_EGG_SCRIPT_URL = that URL
//       SLEEP_EGG_SECRET     = the same secret as below
//     then redeploy the site.
//
// The email goes to the account that owns this script. To send it
// somewhere else, set SEND_TO.
// After editing this file, use Deploy → Manage deployments → edit → New
// version, so the URL stays the same.

const SECRET = 'paste-the-same-long-random-string-as-SLEEP_EGG_SECRET'
const SEND_TO = '' // empty: your own address
const YOUR_TIMEZONE = 'Asia/Colombo'

function doPost(e) {
  let data
  try {
    data = JSON.parse(e.postData.contents)
  } catch (err) {
    return ContentService.createTextOutput('')
  }
  if (data.secret !== SECRET) return ContentService.createTextOutput('')

  const where = [data.city, data.region, data.country].filter(String).join(', ') || 'Unknown'
  const when = Utilities.formatDate(new Date(), YOUR_TIMEZONE, 'EEE d MMM yyyy, HH:mm')

  const lines = [
    'Someone found the sleep easter egg on madewithearthfoam.',
    '',
    'Where:      ' + where,
    'When:       ' + when + ' (Sri Lanka time)',
    'Their time: ' + (data.localTime || 'unknown'),
    'Page:       ' + (data.page || '/'),
    'How:        ' + (data.how || 'unknown'),
    'Device:     ' + (data.device || 'unknown'),
    'Language:   ' + (data.language || 'unknown'),
    'Time zone:  ' + (data.timezone || 'unknown'),
    'Came from:  ' + (data.referrer || 'direct / unknown'),
    'Browser:    ' + (data.browser || 'unknown'),
    '',
    'Location is approximate, from their IP address.',
  ]

  MailApp.sendEmail(
    SEND_TO || Session.getEffectiveUser().getEmail(),
    'Sleep egg found' + (data.country ? ' from ' + data.country : ''),
    lines.join('\n'),
  )
  return ContentService.createTextOutput('')
}
