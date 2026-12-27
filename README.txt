ΟΔΗΓΙΕΣ ΕΓΚΑΤΑΣΤΑΣΗΣ - Κινούμενο Εικονίδιο Καιρού (Home Assistant)
==================================================================

1) ΑΝΕΒΑΣΜΑ ΑΡΧΕΙΩΝ ΣΤΟ HOME ASSISTANT
   Μέσα στον φάκελο config/www/ του Home Assistant:
   - Ανέβασε το αρχείο:  weather-widget.js
   - Ανέβασε τον φάκελο: wx/  (με όλα τα .svg αρχεία μέσα)

   Άρα να φαίνονται ως:
   - /config/www/weather-widget.js
   - /config/www/wx/sun.svg, cloud.svg, moon.svg, ...

2) ΠΡΟΣΘΗΚΗ ΩΣ RESOURCE
   Ρυθμίσεις -> Πίνακες ελέγχου -> (3 τελίτσες πάνω δεξιά) -> Πόροι -> Προσθήκη πόρου:
   - URL:  /local/weather-widget.js?v=1
   - Τύπος: JavaScript Module
   Κάνε ανανέωση σελίδας (Ctrl + F5).

3) ΧΡΗΣΗ ΜΕΣΑ ΣΕ picture-elements
   (άλλαξε το entity: με το δικό σου weather entity, π.χ. weather.forecast_home)

   - type: custom:animated-weather
     entity: weather.forecast_home
     show_label: true
     show_temp: true
     style:
       top: 12%
       left: 12%
       width: 120px

   Extra προαιρετικές ρυθμίσεις:
   - sun: sun.sun                (για εναλλαγή ήλιου/φεγγαριού)
   - wind_strong: 25             (πόσα km/h θεωρείται δυνατός αέρας)
   - show_label: false           (αν θες μόνο το εικονίδιο χωρίς ετικέτα)
   - show_temp: false            (αν δεν θες θερμοκρασία στην ετικέτα)
   - test_state: lightning-rainy (για δοκιμή: sunny, rainy, snowy, fog, ...)
