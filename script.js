<!DOCTYPE html>

<html lang="en">

<head>

  <meta charset="utf-8"/>

  <title>YT-Boost</title>

  <meta name="viewport" content="width=device-width,initial-scale=1">

  <!-- PWA manifest so Chrome offers “Add to Home screen” -->

  <link rel="manifest" href="data:application/manifest+json,{

      \"name\":\"YT-Boost\",\"short_name\":\"YT-Boost\",\"display\":\"standalone\",

      \"start_url\":\"/\",\"theme_color\":\"#ff0000\",\"background_color\":\"#000000\"

  }">

  <style>

    html,body{margin:0;height:100%;background:#000;color:#fff;font-family:sans-serif}

    #urlIn{width:90%;padding:.7em;font-size:1.2em;border:none;border-radius:4px}

    button{padding:.7em 1.2em;font-size:1.2em;border:none;background:#ff0000;color:#fff;border-radius:4px}

    #status{margin:1em 0}

  </style>

</head>

<body>

  <center style="padding-top:20vh">

    <h2>YouTube LOUD-BOOST</h2>

    <input id="urlIn" type="text" placeholder="Paste YouTube link / watch?v=…">

    <br><br>

    <button id="goBtn">GO LOUD</button>

    <div id="status">Waiting for URL…</div>

  </center>

  <!-- hidden iframe will actually hold the YouTube player -->

  <iframe id="ytFrame" style="display:none" allow="autoplay"></iframe>

  <script>

  /* ========== helpers ========== */

  function extractId(url){

    const m = url.match(/(?:v=|\/)([0-9A-Za-z_-]{11}).*/);

    return m ? m[1] : null;

  }

  /* ========== audio-boost ========== */

  let boostNode = null;

  function attachBoost(){

    // create Web-Audio context on first user gesture (required by Chrome)

    const ctx = new (window.AudioContext || window.webkitAudioContext)();

    // grab the <iframe> element’s audio

    const iframe = document.getElementById('ytFrame');

    const media = iframe.contentWindow.document.querySelector('video') ||

                  iframe.contentDocument.querySelector('video');

    // create a MediaElementSource from the <video> tag inside the iframe

    const source = ctx.createMediaElementSource(media);

    const gain   = ctx.createGain();

    gain.gain.value = 10;   // ≈ +20 dB; set lower if you want less distortion

    source.connect(gain);

    gain.connect(ctx.destination);

    boostNode = gain;

    document.getElementById('status').textContent =

      'Boost active.  Use hardware volume keys for final control.';

  }

  /* ========== UI wiring ========== */

  document.getElementById('goBtn').addEventListener('click', () => {

    let url = document.getElementById('urlIn').value.trim();

    let id  = extractId(url);

    if(!id){

      alert('Bad URL – could not find 11-char video ID.');

      return;

    }

    // load the video in the hidden iframe with modest params

    const iframe = document.getElementById('ytFrame');

    iframe.src = `https://www.youtube.com/embed/${id}?autoplay=0&enablejsapi=1&rel=0`;

    document.getElementById('status').textContent =

      'Video loaded.  Tap the red YouTube play button, then we’ll boost.';

    // once the iframe has loaded its document, wait for user to press play

    iframe.onload = () => {

      // need user gesture to create AudioContext

      iframe.contentWindow.addEventListener('click', attachBoost, {once:true});

    };

    // additionally force device volume to 100 %

    try {

      navigator.volumeManager?.setVolume?.(1.0);

    } catch(e){

      // standard web can’t set system volume; prompt user

      alert('Now press your physical volume-up key until max!');

    }

  });

  /* ==== optional: install prompt for PWA ==== */

  window.addEventListener('beforeinstallprompt', e => {

    e.prompt();

  });

  </script>

</body>

</html>