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
