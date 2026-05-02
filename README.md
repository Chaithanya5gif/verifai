# Verifai - Fake Job Posting Detection

Verifai is a hybrid project designed to detect fraudulent job postings using Machine Learning and Heuristic text analysis. It features a robust Python-based Data Science pipeline alongside a modern web interface (ORBIT SCAN). 

## 🌟 Project Components

1. **Machine Learning Pipeline (`fake_job_detection.py` & `.ipynb`)**
   - **Data Processing**: Preprocesses job postings from Kaggle's "Real or Fake Job Posting Prediction" dataset.
   - **Feature Engineering**: Uses TF-IDF (Term Frequency-Inverse Document Frequency) vectorization to convert text fields (title, company profile, description, etc.) into numerical features.
   - **Models**: Trains Logistic Regression and Multinomial Naive Bayes classifiers.
   - **Evaluation**: Evaluates using ROC-AUC, Precision, Recall, and F1-Scores. 

2. **Automated Reporting (`generate_report.py`)**
   - Automatically generates a comprehensive Word document (`Fake_Job_Detection_Report.docx`) detailing the methodology, results, feature importance, and conclusions.

3. **Web Application (`index.html` & `verifai-app/`)**
   - **ORBIT SCAN**: A frontend interface (available as a Next.js app and a standalone HTML file) that allows users to paste job postings and receive real-time analysis.
   - **Heuristic Engine**: Offline capability to detect common fraud patterns (e.g., upfront fees, unrealistic salary, messaging app contact) and distinguish between "Legitimate", "Ghost Jobs", and "Fraudulent" listings.

---

## 📊 System Architecture & Flowchart

```mermaid
graph TD
    %% Styling
    classDef dataset fill:#f9f9f9,stroke:#333,stroke-width:2px;
    classDef process fill:#e1f5fe,stroke:#03a9f4,stroke-width:2px;
    classDef model fill:#e8f5e9,stroke:#4caf50,stroke-width:2px;
    classDef output fill:#fff3e0,stroke:#ff9800,stroke-width:2px;
    classDef webapp fill:#f3e5f5,stroke:#9c27b0,stroke-width:2px;

    %% Nodes
    A[(Kaggle Dataset:<br/>17.8k Job Postings)]:::dataset
    
    subgraph Data Pipeline
        B(Data Cleaning &<br/>Text Concatenation):::process
        C(TF-IDF Vectorization<br/>Max 10k Features):::process
    end

    subgraph Machine Learning
        D{Model Training}:::model
        E(Logistic Regression<br/>Class Balanced):::model
        F(Naive Bayes):::model
        G[Evaluation & Selection]:::process
        H((Best Model:<br/>Logistic Regression)):::model
    end

    subgraph Outputs & UI
        I[Report Generator<br/>generate_report.py]:::process
        J[\Project Report .docx\]:::output
        K[Plots & Charts .png]:::output
        
        L[Verifai Web App<br/>ORBIT SCAN]:::webapp
        M{Real-time Heuristic &<br/>LLM Analysis}:::webapp
    end

    %% Connections
    A --> B
    B --> C
    C --> D
    D --> E
    D --> F
    E --> G
    F --> G
    G --> H
    
    H -.->|Insights Used For| I
    E --> K
    I --> J
    
    H -.->|Detection Logic Inspired| M
    L --> M
```

---

## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed:
- Python 3.9+
- Node.js 18+ (for the Next.js app)
- `pip` & `npm`

### 1. Running the ML Pipeline

Install the required Python packages:

```bash
pip install pandas numpy matplotlib seaborn scikit-learn wordcloud python-docx
```

Execute the job detection script to train the model and generate analysis plots:

```bash
python fake_job_detection.py
```

Generate the final project report:

```bash
python generate_report.py
```

### 2. Running the Web App

The project includes a Next.js application for an enhanced user experience:

```bash
cd verifai-app
npm install
npm run dev
```

Navigate to `http://localhost:3000` in your browser. Alternatively, you can open the standalone `index.html` file directly in any modern web browser to access the heuristic scanning tool without running a server.

---

## 📈 Key Findings

- **Imbalance**: Fraudulent jobs account for only ~4.8% of postings, requiring class-weight adjustments.
- **Top Fraud Indicators**: Urgency language, informal contact methods (WhatsApp/Telegram), upfront registration fees, and "work from home data entry" keywords.
- **Top Legitimacy Indicators**: Specific salary brackets, extensive detailed benefits, and structured application portal links. 
- **Model Choice**: Logistic Regression significantly outperformed Naive Bayes in Recall, crucial for minimizing false negatives in fraud detection.
