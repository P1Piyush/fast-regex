const regexInput = document.getElementById('regex-input');
const flagsInput = document.getElementById('flags-input');
const testString = document.getElementById('test-string');
const highlights = document.getElementById('highlights');
const errorMsg = document.getElementById('error-message');
const matchCount = document.getElementById('match-count');
const matchesList = document.getElementById('matches-list');

function updateHighlights() {
    const text = testString.value;
    const regexStr = regexInput.value;
    const flagsStr = flagsInput.value;

    if (!regexStr) {
        highlights.innerHTML = escapeHtml(text);
        errorMsg.className = 'error-hidden';
        matchCount.textContent = '0 matches found';
        matchesList.innerHTML = '';
        return;
    }

    try {
        const regex = new RegExp(regexStr, flagsStr);
        errorMsg.className = 'error-hidden';

        let highlightedText = '';
        let lastIndex = 0;
        let match;
        let matches = [];

        // If 'g' flag is missing but there's a match, exec will loop infinitely if we aren't careful.
        // We'll enforce 'g' for highlighting purposes if not present, but show correct match count.
        const execRegex = new RegExp(regexStr, flagsStr.includes('g') ? flagsStr : flagsStr + 'g');

        while ((match = execRegex.exec(text)) !== null) {
            if (match[0].length === 0) {
                execRegex.lastIndex++;
                continue;
            }
            
            highlightedText += escapeHtml(text.substring(lastIndex, match.index));
            highlightedText += `<mark>${escapeHtml(match[0])}</mark>`;
            lastIndex = match.index + match[0].length;
            
            matches.push(match[0]);

            if (!flagsStr.includes('g')) break; // Only find first match if no 'g' flag
        }

        highlightedText += escapeHtml(text.substring(lastIndex));
        highlights.innerHTML = highlightedText;

        // Update Results Panel
        matchCount.textContent = `${matches.length} match${matches.length === 1 ? '' : 'es'} found`;
        matchesList.innerHTML = matches.map((m, i) => `<li>[${i + 1}] ${escapeHtml(m)}</li>`).join('');

    } catch (e) {
        errorMsg.className = 'error-visible';
        errorMsg.textContent = e.message;
        highlights.innerHTML = escapeHtml(text);
        matchCount.textContent = '0 matches found';
        matchesList.innerHTML = '';
    }
}

function handleScroll() {
    highlights.scrollTop = testString.scrollTop;
    highlights.scrollLeft = testString.scrollLeft;
}

function escapeHtml(unsafe) {
    return unsafe
         .replace(/&/g, "&amp;")
         .replace(/</g, "&lt;")
         .replace(/>/g, "&gt;")
         .replace(/"/g, "&quot;")
         .replace(/'/g, "&#039;");
}

regexInput.addEventListener('input', updateHighlights);
flagsInput.addEventListener('input', updateHighlights);
testString.addEventListener('input', updateHighlights);
testString.addEventListener('scroll', handleScroll);

// Initial run
updateHighlights();
