import 'dotenv/config';

async function main() {
  console.log('📦 Dscalpeur is starting...');
  console.log('Environment:', process.env.NODE_ENV || 'development');
  
  // TODO: Initialize services here
}

main().catch((error) => {
  console.error('Fatal error during startup:', error);
  process.exit(1);
});
