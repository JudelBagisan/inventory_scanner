# PDS Template Instructions

This file explains how to create and customize the `PDS_Template.xlsx` file.

## Option 1: Let the System Generate It

If you don't provide a `PDS_Template.xlsx` file, the system will automatically generate a basic PDS structure with the following layout:

- **Title:** CS FORM 212 (Revised 2017)
- **Section I:** PERSONAL INFORMATION
- **Fields:**
  - Surname (Row 7)
  - First Name (Row 8)
  - Middle Name (Row 9)
  - Date of Birth (Row 11)
  - Place of Birth (Row 13)
  - Residential Address (Row 15)

## Option 2: Create Your Own Template

To use a custom template:

1. Create an Excel file named `PDS_Template.xlsx`
2. Place it in the project root directory (same level as `package.json`)
3. Design your PDS form layout as desired

### Cell Mapping Strategy

The system uses two methods to find where to insert data:

**Method 1: Label Search (Recommended)**
- The system searches for labels like "SURNAME", "FIRST NAME", etc.
- It then fills the cell immediately to the right of that label
- This is flexible and adapts to your template layout

**Method 2: Fixed Cell Positions (Fallback)**
If labels aren't found, the system uses these default cells:
- Surname → C7
- First Name → C8
- Middle Name → C9
- Date of Birth → C11
- Residential Address → C15

### Best Practices for Custom Templates

1. **Use clear labels:** Include text like "SURNAME", "FIRST NAME", "MIDDLE NAME", "DATE OF BIRTH", "RESIDENTIAL ADDRESS"
2. **Leave space:** Ensure there's an empty cell to the right of each label for data entry
3. **Formatting:** The system preserves your template's formatting (borders, colors, fonts)
4. **Merged cells:** The system handles merged cells correctly

### Example Template Structure

```
Row 1: [MERGED] CS FORM 212 (Revised 2017)
Row 2: [MERGED] PERSONAL DATA SHEET
Row 5: I. PERSONAL INFORMATION
Row 7: SURNAME                    | [Data will be inserted here]
Row 8: FIRST NAME                 | [Data will be inserted here]
Row 9: MIDDLE NAME                | [Data will be inserted here]
Row 11: DATE OF BIRTH             | [Data will be inserted here]
Row 15: RESIDENTIAL ADDRESS       | [Data will be inserted here]
```

## Extending the System

To add more fields:

1. Update the `ExtractedData` interface in `app/actions.ts`
2. Modify the Gemini prompt to extract additional fields
3. Add the field mappings in the `generateExcelFile` function
4. Update your template to include labels for new fields

Example for adding "SEX" field:

```typescript
// In app/actions.ts
interface ExtractedData {
  surname: string
  firstName: string
  middleName: string
  dob: string
  address: string
  sex: string  // Add this
}

// In the prompt
const prompt = `... Surname, First Name, Middle Name, Date of Birth, Sex, and Residential Address. 
Return only a valid JSON with keys: "surname", "firstName", "middleName", "dob", "sex", "address". ...`

// In generateExcelFile function
const sexCell = findCellByLabel(worksheet, 'SEX') || 'C12'
worksheet.getCell(sexCell).value = data.sex
```

## Testing Your Template

1. Place your `PDS_Template.xlsx` in the project root
2. Run `npm run dev`
3. Upload a test PDS image
4. Download the generated Excel file
5. Verify that data appears in the correct cells

## Official PDS Format

The official CS Form 212 (Revised 2017) can be downloaded from the Civil Service Commission website. You can use it as a base for your template.
