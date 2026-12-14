# Kiosk integration

Synthetic evaluation fixture. The service, its partner and its figures are invented.

The visits list holds every booking across the estate, about 40,000 a month, and is kept for two years.

The booking partner's visitor kiosks in prison visitor centres call the prisons list to show visiting slots. In staging the kiosk calls:

```text
GET https://visit-booking.example/v1/prisons?api_key=eval-demo-key-5521
```

The production key is held in the partner's configuration.
