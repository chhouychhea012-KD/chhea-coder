# Contact map

- Location: the portfolio's existing public PNC coordinates, 11.5508551, 104.8830826.
- Cambodia boundary: Natural Earth 1:50m admin-0 countries, extracted for ADM0_A3 KHM. Used at country scale only; it is not a street-level survey.
  Source: https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson
  License: public domain, https://www.naturalearthdata.com/about/terms-of-use/
- Base tiles: https://tile.openstreetmap.org/{z}/{x}/{y}.png, with visible OpenStreetMap attribution. No prefetching, offline downloads, or caching proxy.
  Policy: https://operations.osmfoundation.org/policies/tiles/
- Leaflet: 1.9.4, https://leafletjs.com/reference-1.9.4.html

The map loads near the viewport. Browser caching follows tile response headers. Tile service availability is external; location details and Google Maps directions remain available if tiles fail. No visitor geolocation is requested.
