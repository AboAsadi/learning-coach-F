import {verifyVault,VAULT_COUNTS} from './vault-fixtures.mjs';
const [directory,countText]=process.argv.slice(2),count=Number(countText);
if(!directory||!VAULT_COUNTS.includes(count))throw new Error('Usage: node devlab/phase6/verify-vault.mjs EXISTING_SYNTHETIC_DIRECTORY 100|1000|5000|20000|50000');
console.log('DEVLAB_VAULT '+JSON.stringify(await verifyVault(directory,count)));
