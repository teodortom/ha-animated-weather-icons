# Home Assistant Animated Weather Icons (`custom:animated-weather`)

Κινούμενο εικονίδιο καιρού για **Home Assistant** (custom JavaScript module + ρεαλιστικά SVG layers με CSS animation).

## Εγκατάσταση (3 βήματα)

1. **Κατέβασε** το `animated-weather-icons.zip` από τα [Releases](../../releases/latest) (ή πάρε τα αρχεία κατευθείαν από αυτό το repo).
2. **Ανέβασε** στον φάκελο `config/www/` του Home Assistant:
   - `weather-widget.js`
   - τον φάκελο `wx/` (όλα τα `.svg`)
   Άρα: `/config/www/weather-widget.js` και `/config/www/wx/*.svg`.
3. **Πρόσθεσε Resource**:
   *Ρυθμίσεις → Πίνακες ελέγχου → (3 τελίτσες) → Πόροι → Προσθήκη πόρου*
   - URL: `/local/weather-widget.js?v=1`
   - Τύπος: **JavaScript Module**
   - Κάνε refresh (`Ctrl + F5`).

## Χρήση σε `picture-elements`

```yaml
- type: custom:animated-weather
  entity: weather.forecast_home
  show_label: true
  show_temp: true
  style:
    top: 12%
    left: 12%
    width: 120px
```

### Προαιρετικές ρυθμίσεις
| Κλειδί | Προεπιλογή | Περιγραφή |
| :--- | :--- | :--- |
| `entity` | `weather.home` | Το `weather.*` entity σου |
| `sun` | `sun.sun` | Για εναλλαγή ήλιου / φεγγαριού |
| `wind_strong` | `25` | Όριο (km/h) για εφέ ανέμου |
| `show_label` | `true` | Εμφάνιση ετικέτας κατάστασης |
| `show_temp` | `false` | Εμφάνιση θερμοκρασίας στην ετικέτα |
| `test_state` | `null` | Προεπισκόπηση κατάστασης (π.χ. `lightning-rainy`, `rainy`, `snowy`, `fog`) |
