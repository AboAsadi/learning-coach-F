// Fresh synthetic fixtures only. Existing directories are never modified.
import {generateVault,VAULT_COUNTS} from '../../phase6/vault-fixtures.mjs';
const [output,countText]=process.argv.slice(2),count=Number(countText);
if(!output||!VAULT_COUNTS.includes(count))throw Error('Usage: node scripts/generate-performance-vault.mjs NEW_DIRECTORY 100|1000|5000|20000|50000');
console.log(JSON.stringify(await generateVault(output,count)));
