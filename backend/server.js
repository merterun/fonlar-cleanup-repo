const express = require('express');
const axios = require('axios');
const cors = require('cors');
const cheerio = require('cheerio');
const app = express();

// Enable CORS
app.use(cors());

// Endpoint to fetch fund data
app.get('/api/fund/:fundCode', async (req, res) => {
    try {
        // Configure axios with proper headers
        const response = await axios.get(`https://www.tefas.gov.tr/FonAnaliz.aspx?FonKod=${req.params.fundCode}`, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
                'Accept-Language': 'tr,en-US;q=0.7,en;q=0.3',
                'Connection': 'keep-alive',
                'Upgrade-Insecure-Requests': '1',
                'Cache-Control': 'max-age=0',
                'Referer': 'https://www.tefas.gov.tr/',
                'Cookie': 'ASP.NET_SessionId=dummy_session'
            },
            timeout: 10000, // 10 second timeout
            maxRedirects: 5
        });

        // Parse the HTML
        const $ = cheerio.load(response.data);
        
        // Helper function to clean and parse numbers
        const parseNumber = (text) => {
            if (!text) return null;
            return Number(text.replace(/[^0-9,.-]/g, '').replace(/\./g, '').replace(',', '.'));
        };

        // Extract the data using the provided HTML structure
        const fundData = {
            fundName: $('#MainContent_FormViewMainIndicators_LabelFund').text().trim(),
            lastPrice: parseNumber($('.top-list li:nth-child(1) span').text()),
            dailyReturn: parseNumber($('.top-list li:nth-child(2) span').text()),
            shares: parseNumber($('.top-list li:nth-child(3) span').text()),
            totalValue: parseNumber($('.top-list li:nth-child(4) span').text()),
            category: $('.top-list li:nth-child(5) span').text().trim(),
            investorCount: parseNumber($('ul li:contains("Yatırımcı Sayısı") span').text()),
            marketShare: parseNumber($('ul li[title*="Pazar"] span').text()),
            returns: {
                oneMonth: parseNumber($('.price-indicators li:nth-child(1) span').text()),
                threeMonths: parseNumber($('.price-indicators li:nth-child(2) span').text()),
                sixMonths: parseNumber($('.price-indicators li:nth-child(3) span').text()),
                oneYear: parseNumber($('.price-indicators li:nth-child(4) span').text())
            }
        };

        // Send the extracted data
        res.json(fundData);
    } catch (error) {
        console.error('Error details:', {
            message: error.message,
            code: error.code,
            response: error.response?.status
        });
        
        // Send appropriate error response
        res.status(500).json({ 
            error: 'Failed to fetch fund data',
            details: error.message,
            code: error.code
        });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});