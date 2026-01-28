
import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:3000';
const SHOP_DOMAIN = 'review-importer.myshopify.com';

async function runVerification() {
    console.log('🚀 Starting Backend Verification...');

    // 1. Test Import (Scrape)
    console.log('\n--- 1. Testing Import ---');
    try {
        const scrapeRes = await fetch(`${BASE_URL}/api/scrape`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                shopDomain: SHOP_DOMAIN,
                productId: 'gid://shopify/Product/999999999', // Test product ID
                sourceUrl: 'https://demo.example.com/product/test',
                ratingFilter: 'four_to_five',
            }),
        });

        const scrapeData = await scrapeRes.json();
        console.log('Import Response Status:', scrapeRes.status);
        console.log('Import Result:', JSON.stringify(scrapeData, null, 2));

        if (!scrapeData.success || scrapeData.imported === 0) {
            throw new Error('Import failed or no reviews imported');
        }
    } catch (error) {
        console.error('❌ Import Step Failed:', error);
        process.exit(1);
    }

    // 2. Test List Reviews
    console.log('\n--- 2. Testing List Reviews ---');
    let reviewId = '';
    try {
        const listRes = await fetch(`${BASE_URL}/api/reviews/list?shop=${SHOP_DOMAIN}`);
        const listData = await listRes.json();
        console.log('List Response Status:', listRes.status);
        console.log(`Found ${listData.reviews?.length || 0} reviews`);

        if (!listData.reviews || listData.reviews.length === 0) {
            throw new Error('No reviews found after import');
        }

        reviewId = listData.reviews[0].id;
        console.log('Selected Review ID for testing:', reviewId);
    } catch (error) {
        console.error('❌ List Step Failed:', error);
        process.exit(1);
    }

    // 3. Test Update Visibility (Hide)
    console.log('\n--- 3. Testing Update Visibility (Hide) ---');
    try {
        const updateRes = await fetch(`${BASE_URL}/api/reviews/update`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                reviewId: reviewId,
                isVisible: false,
            }),
        });
        const updateData = await updateRes.json();
        console.log('Update Response:', updateData);

        if (!updateData.success) {
            throw new Error('Update failed');
        }
    } catch (error) {
        console.error('❌ Update Step Failed:', error);
        process.exit(1);
    }

    // 4. Test Delete Review
    console.log('\n--- 4. Testing Delete Review ---');
    try {
        const deleteRes = await fetch(`${BASE_URL}/api/reviews/delete?id=${reviewId}`, {
            method: 'DELETE',
        });
        const deleteData = await deleteRes.json();
        console.log('Delete Response:', deleteData);

        if (!deleteData.success) {
            throw new Error('Delete failed');
        }
    } catch (error) {
        console.error('❌ Delete Step Failed:', error);
        process.exit(1);
    }

    console.log('\n✅ VERIFICATION SUCCESSFUL! All backend flows working.');
}

runVerification();
