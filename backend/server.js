import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

const classifyUserSession = (events) => {
    let counts = { view: 0, cartAdd: 0, checkoutInit: 0, purchase: 0, promoApply: 0, lowPriceSort: 0 };
    
    events.forEach(e => {
        if (e.type === 'view_product') counts.view++;
        if (e.type === 'add_to_cart') counts.cartAdd++;
        if (e.type === 'apply_coupon' || e.type === 'visit_sale_page') counts.promoApply++;
        if (e.type === 'sort_low_to_high') counts.lowPriceSort++;
        if (e.type === 'purchase') counts.purchase++;
    });

    if (counts.purchase > 0) {
        return {
            state: 'Loyal Customer',
            confidence: 95,
            evidence: `User successfully completed ${counts.purchase} purchase(s) in this session.`,
            nudge: 'Show VIP loyalty rewards and early-access products.'
        };
    }

    if (counts.cartAdd > 0 && counts.purchase === 0 && events[events.length - 1]?.type !== 'add_to_cart') {
        return {
            state: 'Cart Abandoner',
            confidence: 85,
            evidence: `Added ${counts.cartAdd} item(s) to cart but left without checking out.`,
            nudge: 'Trigger exit-intent banner: "Complete your order now for Free Shipping!"'
        };
    }

    if (counts.promoApply > 0 || counts.lowPriceSort > 0) {
        return {
            state: 'Discount Seeker',
            confidence: 80,
            evidence: `Interacted with sales page/coupons (${counts.promoApply} times) or sorted by lowest price.`,
            nudge: 'Display a subtle banner: "Use code SAVE10 for an extra 10% off!"'
        };
    }

    if (counts.view >= 4 && counts.cartAdd === 0) {
        return {
            state: 'Comparer',
            confidence: 70,
            evidence: `Viewed ${counts.view} different products sequentially without adding to cart.`,
            nudge: 'Show a product comparison popup or highly-rated reviews.'
        };
    }

    return {
        state: 'Browser',
        confidence: 60,
        evidence: `Casual browsing behavior detected with ${counts.view} product views.`,
        nudge: 'Show trending items or dynamically recommend bestsellers.'
    };
};

app.post('/api/classify', (req, res) => {
    const { events } = req.body;
    if (!events || !Array.isArray(events)) {
        return res.status(400).json({ error: 'Invalid events stream' });
    }
    const classification = classifyUserSession(events);
    res.json(classification);
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Backend rules engine running on port ${PORT}`));
