// Simple test script to verify DeepL integration
import { DeepLService } from '../src/services/deepl.service.js';
import dotenv from 'dotenv';

dotenv.config();

async function testDeepLIntegration() {
    console.log('🧪 Testing DeepL Integration...\n');

    // Test 1: Check environment variables
    console.log('1. Environment Variables:');
    console.log(`   DEEPL_API_KEY: ${process.env.DEEPL_API_KEY ? '✅ Present' : '❌ Missing'}`);
    console.log(`   DEEPL_BASE_URL: ${process.env.DEEPL_BASE_URL || 'Using default'}\n`);

    if (!process.env.DEEPL_API_KEY) {
        console.log('❌ DeepL API key not found. Please add DEEPL_API_KEY to your .env file.');
        return;
    }

    try {
        // Test 2: Get supported languages
        console.log('2. Testing getSupportedLanguages...');
        const languages = await DeepLService.getSupportedLanguages();
        console.log(`   ✅ Found ${languages.length} supported languages\n`);

        // Test 3: Simple translation
        console.log('3. Testing single translation...');
        const testText = "Hello, how are you today?";
        const translated = await DeepLService.translateText(testText, 'ES');
        console.log(`   Original: "${testText}"`);
        console.log(`   Spanish: "${translated}"`);
        console.log('   ✅ Single translation successful\n');

        // Test 4: Batch translation
        console.log('4. Testing batch translation...');
        const batchTexts = [
            { text: "Welcome to our platform", targetLang: 'FR' },
            { text: "Thank you for your interest", targetLang: 'DE' },
            { text: "Contact support for help", targetLang: 'IT' }
        ];
        
        const batchResults = await DeepLService.batchTranslate(batchTexts);
        batchResults.forEach((result, index) => {
            console.log(`   ${batchTexts[index].targetLang}: "${result.translated}"`);
        });
        console.log('   ✅ Batch translation successful\n');

        // Test 5: API Usage
        console.log('5. Testing API usage...');
        const usage = await DeepLService.getUsage();
        console.log(`   Characters used: ${usage.character_count}/${usage.character_limit}`);
        console.log('   ✅ Usage check successful\n');

        console.log('🎉 All DeepL integration tests passed!');
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        console.error('Error details:', error);
    }
}

// Run tests if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
    testDeepLIntegration();
}

export { testDeepLIntegration };