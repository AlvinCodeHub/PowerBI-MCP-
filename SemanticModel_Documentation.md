# Power BI Semantic Model Documentation: Sample Model

This document provides a comprehensive, professional breakdown of the Power BI Semantic Model (named **Model**) active on Port `55534`. It details the data sources, Power Query M expressions, table relationships, Dax measures, and security roles.

---

## 1. Model Overview
* **Model Name**: `Model`
* **Default Mode**: Import
* **Culture**: `en-US`
* **Collation**: Default
* **Time Intelligence**: Enabled (Automatic Date/Time tables active)

---

## 2. Table Relationships

The model consists of two primary data tables (`sales` and `financials`) and their corresponding auto-generated local date tables. 

### Relationship Diagram (Mermaid)

```mermaid
erDiagram
    sales ||--o{ LocalDateTable_sales : "Date (1:N)"
    financials ||--o{ LocalDateTable_financials : "Date (1:N)"

    sales {
        string Segment
        string Country
        string Product
        string Discount_Band "Discount Band"
        double Units_Sold "Units Sold"
        int Manufacturing_Price "Manufacturing Price"
        int Sale_Price "Sale Price"
        double Gross_Sales "Gross Sales"
        double Discounts
        double Sales
        double COGS
        double Profit
        datetime Date
        int Month_Number "Month Number"
        string Month_Name "Month Name"
        int Year
    }

    financials {
        string Segment
        string Country
        string Product
        string Discount_Band "Discount Band"
        double Units_Sold "Units Sold"
        int Manufacturing_Price "Manufacturing Price"
        int Sale_Price "Sale Price"
        double Gross_Sales "Gross Sales"
        double Discounts
        double Sales
        double COGS
        double Profit
        datetime Date
        int Month_Number "Month Number"
        string Month_Name "Month Name"
        int Year
    }

    LocalDateTable_sales {
        datetime Date
    }

    LocalDateTable_financials {
        datetime Date
    }
```

### Relationship Catalog

| Relationship Name | From Table | From Column | To Table (Dimension) | To Column | Cardinality | Cross Filter | Active |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `0e3f5226-7341-45d1-8c0c-52d3c21d95f4` | `sales` | `Date` | `LocalDateTable_0878c25d-e7a3-4aa6-9069-87d6e679b978` | `Date` | Many-to-One (`*:1`) | One Direction | Yes |
| `6b98cc84-5988-40a7-886c-53a136ab259c` | `financials` | `Date` | `LocalDateTable_b63b20c4-58d0-4cac-9b8d-0c7a2dad5148` | `Date` | Many-to-One (`*:1`) | One Direction | Yes |

---

## 3. Data Sources & Power Query (M) Code

Both tables load from the same Excel Workbook database:
* **Source Path**: `C:\Program Files\Microsoft Power BI Desktop\bin\SampleData\Financial Sample.xlsx`

Below is the Power Query M code used to ingest and transform each table:

### A. Table: `sales` (Partition: `"financials"`)
This table pulls directly from the Excel table named `"financials"`.

```powerquery
let
    Source = Excel.Workbook(File.Contents("C:\Program Files\Microsoft Power BI Desktop\bin\SampleData\Financial Sample.xlsx"), null, true),
    financials_Table = Source{[Item="financials",Kind="Table"]}[Data],
    #"Changed Type" = Table.TransformColumnTypes(financials_Table,{
        {"Segment", type text}, 
        {"Country", type text}, 
        {"Product", type text}, 
        {"Discount Band", type text}, 
        {"Units Sold", type number}, 
        {"Manufacturing Price", Int64.Type}, 
        {"Sale Price", Int64.Type}, 
        {"Gross Sales", type number}, 
        {"Discounts", type number}, 
        {"Sales", type number}, 
        {"COGS", type number}, 
        {"Profit", type number}, 
        {"Date", type date}, 
        {"Month Number", Int64.Type}, 
        {"Month Name", type text}, 
        {"Year", Int64.Type}
    })
in
    #"Changed Type"
```

### B. Table: `financials` (Partition: `"Sheet1"`)
This table pulls from the Excel worksheet named `"Sheet1"`, promotes the first row to headers, applies type mappings, and changes the `Discount Band` value to `"High"` where `Product` is `"VTT"`.

```powerquery
let
    Source = Excel.Workbook(File.Contents("C:\Program Files\Microsoft Power BI Desktop\bin\SampleData\Financial Sample.xlsx"), null, true),
    Sheet1_Sheet = Source{[Item="Sheet1",Kind="Sheet"]}[Data],
    #"Promoted Headers" = Table.PromoteHeaders(Sheet1_Sheet, [PromoteAllScalars=true]),
    #"Changed Type" = Table.TransformColumnTypes(#"Promoted Headers",{
        {"Segment", type text}, 
        {"Country", type text}, 
        {"Product", type text}, 
        {"Discount Band", type text}, 
        {"Units Sold", type number}, 
        {"Manufacturing Price", Int64.Type}, 
        {"Sale Price", Int64.Type}, 
        {"Gross Sales", type number}, 
        {"Discounts", type number}, 
        {"Sales", type number}, 
        {"COGS", type number}, 
        {"Profit", type number}, 
        {"Date", type date}, 
        {"Month Number", Int64.Type}, 
        {"Month Name", type text}, 
        {"Year", Int64.Type}
    }),
    #"Updated VTT Band" = Table.AddColumn(#"Changed Type", "Discount Band New", each if [Product] = "VTT" then "High" else [Discount Band]),
    #"Removed Old Band" = Table.RemoveColumns(#"Updated VTT Band", {"Discount Band"}),
    #"Renamed Band" = Table.RenameColumns(#"Removed Old Band", {{"Discount Band New", "Discount Band"}})
in
    #"Renamed Band"
```

---

## 4. Measure Dictionary

The `financials` table hosts 4 core DAX measures that compute aggregated performance:

### 1. `Total Sales`
* **Description**: Total Net Sales from financials table
* **DAX Code**:
  ```dax
  Total Sales = SUM(financials[Sales])
  ```
* **Format**: Currency (`$#,0.00`)
* **Business Logic**: Computes the cumulative net sales revenue generated across all segments, products, and countries.

### 2. `Total Profit`
* **Description**: Total Net Profit from financials table
* **DAX Code**:
  ```dax
  Total Profit = SUM(financials[Profit])
  ```
* **Format**: Currency (`$#,0.00`)
* **Business Logic**: Aggregates the net profit, calculated by subtracting Costs of Goods Sold (COGS) and discount values from Gross Sales.

### 3. `Total Units Sold`
* **Description**: Total Units Sold from financials table
* **DAX Code**:
  ```dax
  Total Units Sold = SUM(financials[Units Sold])
  ```
* **Format**: Decimal Number (`#,0`)
* **Business Logic**: Computes the sum of physical product units distributed to customers.

### 4. `Profit Margin`
* **Description**: Profit Margin ratio
* **DAX Code**:
  ```dax
  Profit Margin = DIVIDE([Total Profit], [Total Sales], 0)
  ```
* **Format**: Percentage (`0.00%`)
* **Business Logic**: Calculates the return on sales ratio, representing how much profit is generated for each dollar of sales revenue. Uses the DAX `DIVIDE` function to return `0%` in case of division by zero (e.g., if there are no sales in a filtered context).

---

## 5. Row-Level Security (RLS)

* **Security Roles**: `0` roles defined.
* **Status**: Row-Level Security (RLS) is currently **not configured** in this semantic model. Access to data is unrestricted.

---
