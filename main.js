// --- OpenStreetMap API Configuration ---
const NOMINATIM_API_URL = "https://nominatim.openstreetmap.org/search"
const OVERPASS_API_URL = "https://overpass-api.de/api/interpreter"

// --- Element References ---
const form = document.getElementById("analysis-form")
const businessTypeInput = document.getElementById("business-type")
const locationInput = document.getElementById("location")
const analyzeBtn = document.getElementById("analyze-btn")
const loadingIndicator = document.getElementById("loading-indicator")
const resultsSection = document.getElementById("results-section")
const reportOutput = document.getElementById("report-output")
const recentSearchesSection = document.getElementById("recent-searches")
const recentList = document.getElementById("recent-list")
const printBtn = document.getElementById("print-btn")

// Modal Elements
const modal = document.getElementById("info-modal")
const howItWorksBtn = document.getElementById("how-it-works-btn")
const closeModalBtn = document.querySelector(".close-modal")

// --- Event Listeners ---
form.addEventListener("submit", handleFormSubmit)
howItWorksBtn.addEventListener("click", () => modal.classList.remove("hidden"))
closeModalBtn.addEventListener("click", () => modal.classList.add("hidden"))
window.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.add("hidden")
})
printBtn.addEventListener("click", () => window.print())

// Load recent searches on startup
document.addEventListener("DOMContentLoaded", loadRecentSearches)

// --- Functions ---

/**
 * Handles the form submission to start the market analysis.
 * @param {Event} event - The form submission event.
 */
async function handleFormSubmit(event) {
    event.preventDefault()
    const businessType = businessTypeInput.value.trim()
    const location = locationInput.value.trim()

    if (!businessType || !location) {
        alert("Please fill in both business type and location.")
        return
    }

    showLoading(true)
    resultsSection.classList.add("hidden")
    reportOutput.innerHTML = ""

    try {
        const coordinates = await getCoordinates(location)
        const competitors = await findCompetitors(coordinates, businessType)
        const analysis = analyzeMarket(competitors)

        const report = generateReport(location, businessType, analysis)
        displayReport(report)
        saveRecentSearch(businessType, location)
    } catch (error) {
        console.error("Analysis Error:", error)
        alert(`An error occurred: ${error.message}. Check the console for details.`)
    } finally {
        showLoading(false)
        // Clear form inputs after analysis
        businessTypeInput.value = ""
        locationInput.value = ""
    }
}

/**
 * Shows or hides the loading indicator.
 * @param {boolean} isLoading - Whether to show the loading indicator.
 */
function showLoading(isLoading) {
    if (isLoading) {
        loadingIndicator.classList.remove("hidden")
        analyzeBtn.disabled = true
        analyzeBtn.innerHTML = '<div class="spinner" style="width: 20px; height: 20px; border-width: 2px; margin: 0;"></div> Analyzing...'
    } else {
        loadingIndicator.classList.add("hidden")
        analyzeBtn.disabled = false
        analyzeBtn.innerHTML = '<span>Analyze Market</span><i class="fa-solid fa-arrow-right"></i>'
    }
}

/**
 * Displays the generated report in the UI.
 * @param {string} report - The report content.
 */
function displayReport(report) {
    reportOutput.innerHTML = report
    resultsSection.classList.remove("hidden")
    resultsSection.scrollIntoView({ behavior: 'smooth' })
}

/**
 * Analyzes the list of competitors to determine market saturation.
 * @param {Array} competitors - A list of competitor objects.
 * @returns {object} An analysis object.
 */
function analyzeMarket(competitors) {
    const competitorCount = competitors.length
    let competitionLevel
    let verdict
    let marketSummary
    let conclusion

    if (competitorCount > 5) {
        competitionLevel = "Highly competitive"
        verdict = "BAD"
        marketSummary = `The area has ${competitorCount} direct competitors, indicating a highly saturated market. New businesses may find it difficult to attract customers.`
        conclusion = "Entering this market is not recommended due to the high number of existing competitors. A very unique and well-funded business plan would be required to succeed."
    } else if (competitorCount >= 2) {
        competitionLevel = "Moderately competitive"
        verdict = "AVERAGE"
        marketSummary = `With ${competitorCount} competitors nearby, the market is moderately active. There is an existing customer base, but you will need to differentiate your business to capture market share.`
        conclusion = "This is a viable option, but success will depend on your ability to stand out. Focus on a unique value proposition, superior service, or a niche target audience."
    } else {
        competitionLevel = "Low competition"
        verdict = "GOOD"
        marketSummary = `With ${competitorCount === 1 ? "only 1" : "no"} direct competitor(s) found, there is a clear opportunity to enter the market. First-mover advantage could be significant.`
        conclusion = "This appears to be a promising location. The low level of competition presents a strong opportunity to establish your brand and capture the local market."
    }

    // Simple demand insight (can be expanded)
    const demandInsight = "Demand is assumed to be average. Further market research on local demographics and preferences is recommended."

    return {
        competitors: competitors,
        competitorCount,
        competitionLevel,
        demandInsight,
        verdict,
        marketSummary,
        conclusion
    }
}

/**
 * Generates the final report string based on the analysis.
 * @param {string} location - The location that was analyzed.
 * @param {string} businessType - The type of business.
 * @param {object} analysis - The analysis result from analyzeMarket.
 * @returns {string} The formatted report.
 */
function generateReport(location, businessType, analysis) {
    const competitorList = analysis.competitors.length > 0
        ? `<ul class="competitor-list">${analysis.competitors.map(c => `<li>${c.name}</li>`).join('')}</ul>`
        : "<p>No direct competitors found nearby.</p>"

    const suggestions = getBusinessSuggestions(businessType, analysis.competitionLevel)

    return `
        <div class="report-grid">
            <div class="report-card">
                <div class="card-header"><i class="fa-solid fa-map-location-dot"></i> Location Analysis</div>
                <p><strong>Location:</strong> ${location}</p>
                <p><strong>Business Type:</strong> ${businessType}</p>
                <p><strong>Competition Level:</strong> ${analysis.competitionLevel}</p>
            </div>

            <div class="report-card">
                <div class="card-header"><i class="fa-solid fa-users-viewfinder"></i> Competitors Found</div>
                <p style="margin-bottom: 1rem;">Found <strong>${analysis.competitorCount}</strong> competitor(s) within 10km.</p>
                ${competitorList}
            </div>

            <div class="report-card">
                <div class="card-header"><i class="fa-solid fa-chart-simple"></i> Market Summary</div>
                <p>${analysis.marketSummary}</p>
                <p style="margin-top: 1rem;"><strong>Demand Insight:</strong> ${analysis.demandInsight}</p>
            </div>

            <div class="report-card">
                <div class="card-header"><i class="fa-solid fa-lightbulb"></i> Recommendation</div>
                <div style="margin-bottom: 1rem;">
                    <span class="verdict-badge verdict-${analysis.verdict.toLowerCase()}">${analysis.verdict}</span>
                </div>
                <p>${analysis.conclusion}</p>
            </div>

            <div class="report-card" style="grid-column: 1 / -1;">
                <div class="card-header"><i class="fa-solid fa-rocket"></i> Strategic Suggestions</div>
                <ul class="suggestion-list">
                    <li>${suggestions[0]}</li>
                    <li>${suggestions[1]}</li>
                    <li>${suggestions[2]}</li>
                </ul>
            </div>
        </div>
    `
}

/**
 * Generates business suggestions based on business type and competition.
 * @param {string} businessType - The type of business.
 * @param {string} competitionLevel - The level of competition.
 * @returns {Array<string>} An array of three suggestions.
 */
function getBusinessSuggestions(businessType, competitionLevel) {
    if (competitionLevel === "Highly competitive") {
        return [
            `Create a unique theme or atmosphere that stands out from existing ${businessType}s.`,
            `Offer a specialized menu or service not provided by competitors.`,
            `Host events or workshops related to ${businessType} to build a community.`
        ]
    } else if (competitionLevel === "Moderately competitive") {
        return [
            `Analyze competitor reviews to identify their weaknesses and capitalize on them.`,
            `Introduce innovative products or services that fill gaps in the market.`,
            `Collaborate with complementary local businesses for cross-promotion.`
        ]
    } else {
        return [
            `Focus on building strong brand awareness from the start to secure your position.`,
            `Offer introductory promotions to attract first-time customers quickly.`,
            `Gather customer feedback early to adapt and improve your offerings.`
        ]
    }
}

// --- Recent Searches Logic ---

function saveRecentSearch(business, location) {
    let searches = JSON.parse(localStorage.getItem("recentSearches")) || []
    const newSearch = { business, location }
    
    // Avoid duplicates
    searches = searches.filter(s => s.business !== business || s.location !== location)
    searches.unshift(newSearch)
    
    // Keep only last 5
    if (searches.length > 5) searches.pop()
    
    localStorage.setItem("recentSearches", JSON.stringify(searches))
    loadRecentSearches()
}

function loadRecentSearches() {
    const searches = JSON.parse(localStorage.getItem("recentSearches")) || []
    
    if (searches.length === 0) {
        recentSearchesSection.classList.add("hidden")
        return
    }

    recentSearchesSection.classList.remove("hidden")
    recentList.innerHTML = searches.map(s => `
        <div class="search-tag" onclick="rerunSearch('${s.business}', '${s.location}')">
            ${s.business} in ${s.location}
        </div>
    `).join('')
}

// Expose rerunSearch to global scope so onclick works
window.rerunSearch = (business, location) => {
    businessTypeInput.value = business
    locationInput.value = location
    analyzeBtn.click()
}

// --- API FUNCTIONS ---

/**
 * Fetches geographic coordinates for a given address string using Nominatim.
 * @param {string} address - The address to geocode.
 * @returns {Promise<object>} A promise that resolves to an object with lat and lon.
 */
async function getCoordinates(address) {
    const params = new URLSearchParams({
        q: address,
        format: "json",
        limit: 1,
        addressdetails: 1
    })

    const response = await fetch(`${NOMINATIM_API_URL}?${params}`)
    if (!response.ok) {
        throw new Error("Failed to fetch geocoding data from Nominatim.")
    }
    const data = await response.json()

    if (!data || data.length === 0) {
        throw new Error(`Could not find coordinates for "${address}". Please check for spelling errors or try a more specific location.`)
    }

    return { lat: data[0].lat, lon: data[0].lon }
}

/**
 * Finds nearby competitors using the Overpass API with comprehensive search.
 * Searches for all related business types based on the keyword provided.
 * @param {object} location - An object with lat and lon coordinates.
 * @param {string} keyword - The business type to search for.
 * @returns {Promise<Array>} A promise that resolves to a list of competitor places.
 */
async function findCompetitors(location, keyword) {
    const radius = 10000 // 10 km
    const lowerKeyword = keyword.toLowerCase()

    let query = `
        [out:json];
        (
    `

    // Determine search tags based on keyword
    if (lowerKeyword.includes("book")) {
        query += `
            node["shop"="books"](around:${radius},${location.lat},${location.lon});
            node["shop"="bookstore"](around:${radius},${location.lat},${location.lon});
            node["amenity"="library"](around:${radius},${location.lat},${location.lon});
            way["shop"="books"](around:${radius},${location.lat},${location.lon});
            way["shop"="bookstore"](around:${radius},${location.lat},${location.lon});
            way["amenity"="library"](around:${radius},${location.lat},${location.lon});
            relation["shop"="books"](around:${radius},${location.lat},${location.lon});
            relation["shop"="bookstore"](around:${radius},${location.lat},${location.lon});
            relation["amenity"="library"](around:${radius},${location.lat},${location.lon});
        `
    } else if (lowerKeyword.includes("cafe") || lowerKeyword.includes("coffee")) {
        query += `
            node["amenity"="cafe"](around:${radius},${location.lat},${location.lon});
            node["amenity"="restaurant"](around:${radius},${location.lat},${location.lon});
            node["shop"="coffee"](around:${radius},${location.lat},${location.lon});
            way["amenity"="cafe"](around:${radius},${location.lat},${location.lon});
            way["amenity"="restaurant"](around:${radius},${location.lat},${location.lon});
            way["shop"="coffee"](around:${radius},${location.lat},${location.lon});
            relation["amenity"="cafe"](around:${radius},${location.lat},${location.lon});
            relation["amenity"="restaurant"](around:${radius},${location.lat},${location.lon});
            relation["shop"="coffee"](around:${radius},${location.lat},${location.lon});
        `
    } else {
        // Generic search for any business with matching name
        query += `
            node["name"~"${lowerKeyword}",i](around:${radius},${location.lat},${location.lon});
            way["name"~"${lowerKeyword}",i](around:${radius},${location.lat},${location.lon});
            relation["name"~"${lowerKeyword}",i](around:${radius},${location.lat},${location.lon});
        `
    }

    query += `
        );
        out center;
    `

    try {
        const response = await fetch(OVERPASS_API_URL, {
            method: "POST",
            body: query
        })

        if (!response.ok) {
            throw new Error("Failed to fetch data from Overpass API.")
        }

        const data = await response.json()

        const uniqueCompetitors = {}
        data.elements.forEach(element => {
            const name = element.tags?.name

            // Skip entries without proper names
            if (!name || name.trim() === "") {
                return
            }

            // Normalize the name to avoid duplicate entries
            const normalizedName = name.trim()

            // Only add if this exact name hasn't been added yet
            if (!uniqueCompetitors[normalizedName]) {
                uniqueCompetitors[normalizedName] = {
                    name: normalizedName,
                    lat: element.lat || element.center?.lat,
                    lon: element.lon || element.center?.lon
                }
            }
        })

        const competitors = Object.values(uniqueCompetitors)

        // Sort by name for consistent results
        competitors.sort((a, b) => a.name.localeCompare(b.name))

        return competitors
    } catch (error) {
        console.error("Overpass API Error:", error)
        throw error
    }
}
