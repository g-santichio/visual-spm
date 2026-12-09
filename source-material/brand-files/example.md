## Color Theme Schema

1. **Text/Background - Dark 1**
   - Color: Black
   - Hex: #000000
   - Usage: Primary text, main dark background

2. **Text/Background - Light 1**
   - Color: White
   - Hex: #FFFFFF
   - Usage: Primary text, main light background

3. **Text/Background - Dark 2**
   - Color: Dark Orange
   - Hex: #E65100
   - Usage: Secondary dark background, secondary text

4. **Text/Background - Light 2**
   - Color: Light Gray
   - Hex: #F5F5F5
   - Usage: Secondary light background, secondary text

5. **Accent 1**
   - Color: Vibrant Orange
   - Hex: #FF6C00
   - Usage: Buttons, highlights, primary accents

6. **Accent 2**
   - Color: Bright Yellow
   - Hex: #FFEB3B
   - Usage: Highlights, secondary accents

7. **Accent 3**
   - Color: Red
   - Hex: #F44336
   - Usage: Error messages, critical information

8. **Accent 4**
   - Color: Light Yellow
   - Hex: #FFF9C4
   - Usage: Background for highlighted sections

9. **Accent 5**
   - Color: Dark Gray
   - Hex: #212121
   - Usage: Text-heavy sections background

10. **Accent 6**
    - Color: Light Yellow
    - Hex: #FFEB3B
    - Usage: Decorative elements, minor accents

11. **Hyperlink**
    - Color: Bright Yellow
    - Hex: #FFEB3B
    - Usage: Links

12. **Followed Hyperlink**
    - Color: Vibrant Orange
    - Hex: #FF6C00
    - Usage: Visited links

# CSS

```
:root {
    --text-bg-dark-1: #000000;
    --text-bg-light-1: #FFFFFF;
    --text-bg-dark-2: #E65100;
    --text-bg-light-2: #F5F5F5;
    --accent-1: #FF6C00;
    --accent-2: #FFEB3B;
    --accent-3: #F44336;
    --accent-4: #FFF9C4;
    --accent-5: #212121;
    --accent-6: #FFEB3B;
    --hyperlink: #FFEB3B;
    --followed-hyperlink: #FF6C00;
}

body {
    background-color: var(--text-bg-dark-1);
    color: var(--text-bg-light-1);
}

.header {
    background-color: var(--text-bg-dark-2);
    color: var(--text-bg-light-1);
}

.container {
    background-color: var(--text-bg-light-2);
    color: var(--text-bg-dark-2);
}

.button {
    background-color: var(--accent-1);
    color: var(--text-bg-light-1);
}

.highlight {
    background-color: var(--accent-2);
    color: var(--text-bg-dark-1);
}

.error-message {
    color: var(--accent-3);
}

.card {
    background-color: var(--accent-4);
    border: 1px solid var(--accent-5);
    color: var(--text-bg-dark-1);
}

a {
    color: var(--hyperlink);
}

a:visited {
    color: var(--followed-hyperlink);
}
```
