/**
 * Resolve the transect ID used in Jarkus 2D click URLs.
 *
 * Default rule (all vaknummers):
 *   vaknummer + metrering-without-last-digit, padded to 6 digits
 *
 * Special case (vaknummer 10 / Maasvlakte II):
 *   If Jarkus NetCDF also has the same ID with last digit "2", prefer that ID.
 *   Example: 10000780 -> 10000782 when 10000782 exists in the lookup JSON.
 *
 * ---------------------------------------------------------------------------
 * How to refresh src/data/jarkus-vaknummer-10-ids-ending-2.json
 * ---------------------------------------------------------------------------
 * 1. Re-export areacode-10 IDs ending in 2 from OPeNDAP (Node one-liner):
 *
 *    node -e "const https=require('https');const fs=require('fs');https.get('https://opendap.deltares.nl/thredds/dodsC/opendap/rijkswaterstaat/jarkus/profiles/transect.nc.ascii?id[0:1:2464]',r=>{let d='';r.on('data',c=>d+=c);r.on('end',()=>{const m='id[2465]';const body=d.slice(d.indexOf(m)+m.length).trim();const ids=body.split(/[,\\s]+/).map(Number).filter(n=>n>=1e7&&n<1.1e7&&String(n).endsWith('2'));fs.writeFileSync('src/data/jarkus-vaknummer-10-ids-ending-2.json',JSON.stringify({description:'Jarkus NetCDF transect IDs for areacode/vaknummer 10 that end with 2. Used when resolving click URLs for Jarkus raaien 2D.',source:'https://opendap.deltares.nl/thredds/dodsC/opendap/rijkswaterstaat/jarkus/profiles/transect.nc',generatedAt:new Date().toISOString().slice(0,10),ids},null,2)+'\\n');console.log('wrote',ids.length,'ids');});}).on('error',e=>{console.error(e);process.exit(1);});"
 *
 *    Or with curl + Node filter (PowerShell-friendly):
 *
 *    curl -s "https://opendap.deltares.nl/thredds/dodsC/opendap/rijkswaterstaat/jarkus/profiles/transect.nc.ascii?id[0:1:2464]" -o jarkus-ids.ascii
 *    node -e "const fs=require('fs');const d=fs.readFileSync('jarkus-ids.ascii','utf8');const m='id[2465]';const body=d.slice(d.indexOf(m)+m.length).trim();const ids=body.split(/[,\\s]+/).map(Number).filter(n=>n>=1e7&&n<1.1e7&&String(n).endsWith('2'));fs.writeFileSync('src/data/jarkus-vaknummer-10-ids-ending-2.json',JSON.stringify({description:'Jarkus NetCDF transect IDs for areacode/vaknummer 10 that end with 2. Used when resolving click URLs for Jarkus raaien 2D.',source:'https://opendap.deltares.nl/thredds/dodsC/opendap/rijkswaterstaat/jarkus/profiles/transect.nc',generatedAt:new Date().toISOString().slice(0,10),ids},null,2)+'\\n');"
 *
 * 2. Replace/commit the updated JSON under src/data/
 * 3. Rebuild and redeploy Coastviewer (npm run build && npm run deploy)
 */

import vaknummer10IdsEnding2 from '@/data/jarkus-vaknummer-10-ids-ending-2.json'

const vaknummer10IdsEnding2Set = new Set(
  (vaknummer10IdsEnding2.ids || []).map(String)
)

export function buildBaseTransectId (vaknummer, metrering) {
  const metreringStr = String(metrering)
  const metreringWithoutLastDigit = metreringStr.slice(0, -1)
  const paddedMetrering = metreringWithoutLastDigit.padStart(6, '0')
  return String(vaknummer) + paddedMetrering
}

export function resolveTransectId (vaknummer, metrering) {
  const baseId = buildBaseTransectId(vaknummer, metrering)

  // Prefer …2 IDs for vaknummer 10 when present in the Jarkus NetCDF ID list
  if (String(vaknummer) === '10' && baseId.length > 0) {
    const altId = baseId.slice(0, -1) + '2'
    if (vaknummer10IdsEnding2Set.has(altId)) {
      return altId
    }
  }

  return baseId
}
