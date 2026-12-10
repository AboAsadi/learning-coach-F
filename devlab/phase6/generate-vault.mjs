import {generateVault,VAULT_COUNTS} from './vault-fixtures.mjs';
const [directory,countText]=process.argv.slice(2),count=Number(countText);
if(!directory||!VAULT_COUNTS.includes(count))throw new Error('Usage: node devlab/phase6/generate-vault.mjs NEW_DIRECTORY 100|1000|5000|20000|50000');
console.log(JSON.stringify(await generateVault(directory,count)));
