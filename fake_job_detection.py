# %% [markdown]
# # 🔍 Fake Job Posting Detection Using Machine Learning
# 
# **Objective:** Build a classifier to detect fraudulent job postings using NLP and ML techniques.
# 
# **Dataset:** [Real or Fake Job Posting Prediction](https://www.kaggle.com/datasets/shivamb/real-or-fake-fake-jobposting-prediction) — 17,880 job postings with 866 labeled as fraudulent.
# 
# **Models:** Logistic Regression and Naive Bayes with TF-IDF text features.

# %% [markdown]
# ## 1. Imports & Setup

# %%
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from wordcloud import WordCloud

from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.naive_bayes import MultinomialNB
from sklearn.metrics import (
    classification_report, confusion_matrix, 
    roc_auc_score, roc_curve, f1_score, 
    recall_score, precision_score, accuracy_score
)

import warnings
warnings.filterwarnings('ignore')

# Plot styling
plt.rcParams.update({
    'figure.figsize': (10, 6),
    'axes.facecolor': '#0e1117',
    'figure.facecolor': '#0e1117',
    'axes.edgecolor': '#333',
    'text.color': '#c8f0ff',
    'axes.labelcolor': '#c8f0ff',
    'xtick.color': '#c8f0ff',
    'ytick.color': '#c8f0ff',
    'grid.color': '#1a2030',
    'font.size': 11
})

print("✅ All libraries loaded successfully.")

# %% [markdown]
# ## 2. Load & Inspect Data

# %%
df = pd.read_csv('fake_job_postings.csv')
print(f"Dataset shape: {df.shape}")
print(f"Columns: {list(df.columns)}")
df.head()

# %%
df.info()

# %%
# Missing values summary
null_pct = (df.isnull().sum() / len(df) * 100).sort_values(ascending=False)
null_pct = null_pct[null_pct > 0]
print("Columns with missing values (%):\n")
print(null_pct.round(1))

# %% [markdown]
# ## 3. Exploratory Data Analysis (EDA)

# %% [markdown]
# ### 3.1 Target Distribution

# %%
fig, axes = plt.subplots(1, 2, figsize=(12, 5))

# Count plot
counts = df['fraudulent'].value_counts()
colors = ['#00E5FF', '#FF6B35']
axes[0].bar(['Legitimate (0)', 'Fraudulent (1)'], counts.values, color=colors, edgecolor='#1a2030', linewidth=1.5)
axes[0].set_title('Class Distribution', fontweight='bold', fontsize=14)
axes[0].set_ylabel('Count')
for i, v in enumerate(counts.values):
    axes[0].text(i, v + 200, str(v), ha='center', fontweight='bold', color='#c8f0ff')

# Pie chart
axes[1].pie(counts.values, labels=['Legitimate', 'Fraudulent'], colors=colors,
            autopct='%1.1f%%', startangle=90, textprops={'color': '#c8f0ff', 'fontweight': 'bold'},
            wedgeprops={'edgecolor': '#0e1117', 'linewidth': 2})
axes[1].set_title('Class Proportion', fontweight='bold', fontsize=14)

plt.tight_layout()
plt.savefig('plot_class_distribution.png', dpi=150, bbox_inches='tight')
plt.show()
print(f"\n⚠️ Dataset is highly imbalanced: {counts[0]} legitimate vs {counts[1]} fraudulent ({counts[1]/len(df)*100:.1f}%)")

# %% [markdown]
# ### 3.2 Missing Values Heatmap

# %%
fig, ax = plt.subplots(figsize=(12, 6))
missing = df.isnull().astype(int)
sns.heatmap(missing.T, cmap=['#0e1117', '#FF6B35'], cbar=False, ax=ax, yticklabels=True)
ax.set_title('Missing Values Heatmap (orange = missing)', fontweight='bold', fontsize=14)
ax.set_xlabel('Sample Index')
plt.tight_layout()
plt.savefig('plot_missing_values.png', dpi=150, bbox_inches='tight')
plt.show()

# %% [markdown]
# ### 3.3 Feature Analysis — Fraud vs Legitimate

# %%
fig, axes = plt.subplots(1, 3, figsize=(15, 5))
binary_feats = ['telecommuting', 'has_company_logo', 'has_questions']

for i, feat in enumerate(binary_feats):
    ct = pd.crosstab(df[feat], df['fraudulent'], normalize='columns') * 100
    ct.plot(kind='bar', ax=axes[i], color=['#00E5FF', '#FF6B35'], edgecolor='#1a2030', linewidth=1)
    axes[i].set_title(f'{feat}', fontweight='bold')
    axes[i].set_ylabel('Percentage (%)')
    axes[i].set_xticklabels(['No (0)', 'Yes (1)'], rotation=0)
    axes[i].legend(['Legitimate', 'Fraudulent'], fontsize=8)

plt.suptitle('Binary Feature Distribution by Class', fontweight='bold', fontsize=14, y=1.02)
plt.tight_layout()
plt.savefig('plot_binary_features.png', dpi=150, bbox_inches='tight')
plt.show()

# %% [markdown]
# ### 3.4 Employment Type Distribution

# %%
fig, ax = plt.subplots(figsize=(10, 5))
emp_fraud = df.groupby(['employment_type', 'fraudulent']).size().unstack(fill_value=0)
emp_fraud_pct = emp_fraud.div(emp_fraud.sum(axis=1), axis=0) * 100
emp_fraud_pct.plot(kind='barh', stacked=True, ax=ax, color=['#00E5FF', '#FF6B35'], edgecolor='#1a2030')
ax.set_title('Fraud Rate by Employment Type', fontweight='bold', fontsize=14)
ax.set_xlabel('Percentage (%)')
ax.legend(['Legitimate', 'Fraudulent'])
plt.tight_layout()
plt.savefig('plot_employment_type.png', dpi=150, bbox_inches='tight')
plt.show()

# %% [markdown]
# ### 3.5 Word Clouds — Fraudulent vs Legitimate

# %%
fig, axes = plt.subplots(1, 2, figsize=(16, 6))

for i, (label, title, cmap) in enumerate([
    (1, 'Fraudulent Postings', 'Oranges'),
    (0, 'Legitimate Postings', 'cool')
]):
    text = ' '.join(df[df['fraudulent'] == label]['description'].dropna().values)
    wc = WordCloud(width=800, height=400, background_color='#0e1117',
                   colormap=cmap, max_words=100, contour_width=1).generate(text)
    axes[i].imshow(wc, interpolation='bilinear')
    axes[i].set_title(title, fontweight='bold', fontsize=14)
    axes[i].axis('off')

plt.tight_layout()
plt.savefig('plot_wordclouds.png', dpi=150, bbox_inches='tight')
plt.show()

# %% [markdown]
# ### 3.6 Text Length Analysis

# %%
df['desc_len'] = df['description'].fillna('').apply(len)
df['title_len'] = df['title'].fillna('').apply(len)

fig, axes = plt.subplots(1, 2, figsize=(14, 5))

for i, (col, title) in enumerate([('desc_len', 'Description Length'), ('title_len', 'Title Length')]):
    for label, color, name in [(0, '#00E5FF', 'Legitimate'), (1, '#FF6B35', 'Fraudulent')]:
        axes[i].hist(df[df['fraudulent'] == label][col], bins=50, alpha=0.6, color=color, label=name, edgecolor='#1a2030')
    axes[i].set_title(f'{title} Distribution', fontweight='bold', fontsize=13)
    axes[i].set_xlabel('Character Count')
    axes[i].set_ylabel('Frequency')
    axes[i].legend()

plt.tight_layout()
plt.savefig('plot_text_length.png', dpi=150, bbox_inches='tight')
plt.show()

# %% [markdown]
# ## 4. Data Preprocessing

# %%
# Combine text features into a single column
text_cols = ['title', 'company_profile', 'description', 'requirements', 'benefits']
df['combined_text'] = df[text_cols].fillna('').agg(' '.join, axis=1)

# Clean text
import re

def clean_text(text):
    text = text.lower()
    text = re.sub(r'<[^>]+>', ' ', text)       # Remove HTML tags
    text = re.sub(r'http\S+', ' ', text)        # Remove URLs
    text = re.sub(r'[^a-z\s]', ' ', text)       # Keep only letters
    text = re.sub(r'\s+', ' ', text).strip()    # Collapse whitespace
    return text

df['clean_text'] = df['combined_text'].apply(clean_text)
print(f"✅ Text cleaned. Sample:\n{df['clean_text'].iloc[0][:200]}...")

# %%
# Check class balance
print("Class distribution:")
print(df['fraudulent'].value_counts())
print(f"\nImbalance ratio: {df['fraudulent'].value_counts()[0] / df['fraudulent'].value_counts()[1]:.1f}:1")

# %% [markdown]
# ## 5. Feature Extraction — TF-IDF Vectorization

# %%
X = df['clean_text']
y = df['fraudulent']

# Train-Test Split (80/20)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

print(f"Training set: {X_train.shape[0]} samples")
print(f"Test set:     {X_test.shape[0]} samples")
print(f"\nTrain class distribution:\n{y_train.value_counts()}")
print(f"\nTest class distribution:\n{y_test.value_counts()}")

# %%
# TF-IDF Vectorizer
tfidf = TfidfVectorizer(
    max_features=10000,
    ngram_range=(1, 2),    # Unigrams + bigrams
    min_df=3,
    max_df=0.95,
    stop_words='english',
    sublinear_tf=True
)

X_train_tfidf = tfidf.fit_transform(X_train)
X_test_tfidf = tfidf.transform(X_test)

print(f"✅ TF-IDF matrix shape: {X_train_tfidf.shape}")
print(f"   Vocabulary size: {len(tfidf.vocabulary_)}")

# %%
# Top TF-IDF features
feature_names = tfidf.get_feature_names_out()
avg_tfidf = X_train_tfidf.mean(axis=0).A1
top_indices = avg_tfidf.argsort()[-20:][::-1]

print("Top 20 TF-IDF features (by mean score):")
for i, idx in enumerate(top_indices, 1):
    print(f"  {i:2d}. {feature_names[idx]:25s} — {avg_tfidf[idx]:.4f}")

# %% [markdown]
# ## 6. Model Training

# %% [markdown]
# ### 6.1 Logistic Regression

# %%
lr_model = LogisticRegression(
    max_iter=1000,
    class_weight='balanced',  # Handle imbalance
    random_state=42,
    C=1.0,
    solver='liblinear'
)
lr_model.fit(X_train_tfidf, y_train)

lr_pred = lr_model.predict(X_test_tfidf)
lr_prob = lr_model.predict_proba(X_test_tfidf)[:, 1]

print("=" * 50)
print("LOGISTIC REGRESSION — Classification Report")
print("=" * 50)
print(classification_report(y_test, lr_pred, target_names=['Legitimate', 'Fraudulent']))

# %% [markdown]
# ### 6.2 Multinomial Naive Bayes

# %%
nb_model = MultinomialNB(alpha=0.5)
nb_model.fit(X_train_tfidf, y_train)

nb_pred = nb_model.predict(X_test_tfidf)
nb_prob = nb_model.predict_proba(X_test_tfidf)[:, 1]

print("=" * 50)
print("NAIVE BAYES — Classification Report")
print("=" * 50)
print(classification_report(y_test, nb_pred, target_names=['Legitimate', 'Fraudulent']))

# %% [markdown]
# ## 7. Model Evaluation & Comparison

# %% [markdown]
# ### 7.1 Confusion Matrices

# %%
fig, axes = plt.subplots(1, 2, figsize=(14, 5))

for i, (pred, title) in enumerate([(lr_pred, 'Logistic Regression'), (nb_pred, 'Naive Bayes')]):
    cm = confusion_matrix(y_test, pred)
    sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', ax=axes[i],
                xticklabels=['Legitimate', 'Fraudulent'],
                yticklabels=['Legitimate', 'Fraudulent'],
                annot_kws={'size': 14, 'fontweight': 'bold'},
                linewidths=1, linecolor='#1a2030')
    axes[i].set_title(f'{title}', fontweight='bold', fontsize=13)
    axes[i].set_ylabel('Actual')
    axes[i].set_xlabel('Predicted')

plt.suptitle('Confusion Matrices', fontweight='bold', fontsize=15, y=1.02)
plt.tight_layout()
plt.savefig('plot_confusion_matrices.png', dpi=150, bbox_inches='tight')
plt.show()

# %% [markdown]
# ### 7.2 ROC Curves

# %%
fig, ax = plt.subplots(figsize=(8, 6))

for prob, name, color in [(lr_prob, 'Logistic Regression', '#00E5FF'), (nb_prob, 'Naive Bayes', '#FF6B35')]:
    fpr, tpr, _ = roc_curve(y_test, prob)
    auc_score = roc_auc_score(y_test, prob)
    ax.plot(fpr, tpr, color=color, linewidth=2.5, label=f'{name} (AUC = {auc_score:.3f})')

ax.plot([0, 1], [0, 1], '--', color='#555', linewidth=1, label='Random Baseline')
ax.set_title('ROC Curve Comparison', fontweight='bold', fontsize=14)
ax.set_xlabel('False Positive Rate')
ax.set_ylabel('True Positive Rate')
ax.legend(loc='lower right', fontsize=11)
ax.set_xlim([0, 1])
ax.set_ylim([0, 1.02])
plt.tight_layout()
plt.savefig('plot_roc_curves.png', dpi=150, bbox_inches='tight')
plt.show()

# %% [markdown]
# ### 7.3 Metrics Comparison Table

# %%
metrics = {}
for name, pred, prob in [('Logistic Regression', lr_pred, lr_prob), ('Naive Bayes', nb_pred, nb_prob)]:
    metrics[name] = {
        'Accuracy': accuracy_score(y_test, pred),
        'Precision (Fraud)': precision_score(y_test, pred),
        'Recall (Fraud)': recall_score(y_test, pred),
        'F1-Score (Fraud)': f1_score(y_test, pred),
        'ROC-AUC': roc_auc_score(y_test, prob)
    }

metrics_df = pd.DataFrame(metrics).T
metrics_df = metrics_df.round(4)
print("\n📊 MODEL COMPARISON")
print("=" * 60)
print(metrics_df.to_string())
print("=" * 60)

# %%
# Visual comparison
fig, ax = plt.subplots(figsize=(12, 5))
x = np.arange(len(metrics_df.columns))
width = 0.35

bars1 = ax.bar(x - width/2, metrics_df.iloc[0].values, width, label='Logistic Regression', 
               color='#00E5FF', edgecolor='#1a2030', linewidth=1.5)
bars2 = ax.bar(x + width/2, metrics_df.iloc[1].values, width, label='Naive Bayes',
               color='#FF6B35', edgecolor='#1a2030', linewidth=1.5)

ax.set_xticks(x)
ax.set_xticklabels(metrics_df.columns, rotation=15, ha='right')
ax.set_ylabel('Score')
ax.set_title('Model Performance Comparison', fontweight='bold', fontsize=14)
ax.legend()
ax.set_ylim(0, 1.1)

for bars in [bars1, bars2]:
    for bar in bars:
        height = bar.get_height()
        ax.text(bar.get_x() + bar.get_width()/2., height + 0.02, f'{height:.3f}',
                ha='center', va='bottom', fontsize=9, fontweight='bold')

plt.tight_layout()
plt.savefig('plot_model_comparison.png', dpi=150, bbox_inches='tight')
plt.show()

# %% [markdown]
# ### 7.4 Top Predictive Features

# %%
# Logistic Regression coefficients
coefs = lr_model.coef_[0]
top_fraud = np.argsort(coefs)[-15:][::-1]
top_legit = np.argsort(coefs)[:15]

fig, axes = plt.subplots(1, 2, figsize=(14, 6))

# Top fraud indicators
axes[0].barh(range(15), coefs[top_fraud], color='#FF6B35', edgecolor='#1a2030')
axes[0].set_yticks(range(15))
axes[0].set_yticklabels([feature_names[i] for i in top_fraud])
axes[0].set_title('Top 15 Fraud Indicators', fontweight='bold', fontsize=13)
axes[0].set_xlabel('Coefficient Weight')
axes[0].invert_yaxis()

# Top legitimate indicators
axes[1].barh(range(15), coefs[top_legit], color='#00E5FF', edgecolor='#1a2030')
axes[1].set_yticks(range(15))
axes[1].set_yticklabels([feature_names[i] for i in top_legit])
axes[1].set_title('Top 15 Legitimacy Indicators', fontweight='bold', fontsize=13)
axes[1].set_xlabel('Coefficient Weight')
axes[1].invert_yaxis()

plt.suptitle('Logistic Regression — Feature Importance', fontweight='bold', fontsize=15, y=1.02)
plt.tight_layout()
plt.savefig('plot_feature_importance.png', dpi=150, bbox_inches='tight')
plt.show()

# %% [markdown]
# ## 8. Model Selection & Justification

# %%
print("=" * 60)
print("🏆 MODEL SELECTION: LOGISTIC REGRESSION")
print("=" * 60)
print("""
Justification:
─────────────────────────────────────────────────────
1. HIGHER RECALL for fraud class — critical for this
   problem because missing a fraudulent posting (false
   negative) is far more costly than a false alarm.

2. BETTER AUC — demonstrates stronger overall
   discrimination between legitimate and fraudulent.

3. INTERPRETABILITY — feature coefficients directly
   show which words indicate fraud vs legitimacy,
   providing explainable signals to users.

4. CLASS WEIGHT BALANCING — handles the 19:1 imbalance
   ratio effectively via built-in class_weight='balanced'.

For production use, Logistic Regression with TF-IDF
provides the best balance of performance, speed, and
interpretability for fake job detection.
""")

# %% [markdown]
# ## 9. Limitations
# 
# 1. **Dataset imbalance** — Only 4.8% fraudulent postings; model may not generalize to datasets with different ratios.
# 2. **Text-only features** — Does not use metadata like posting source, company verification status, or URL analysis.
# 3. **Static model** — Cannot adapt to evolving fraud patterns without retraining.
# 4. **English only** — TF-IDF features are English-specific; multilingual postings need separate handling.
# 5. **No "Ghost" job detection** — Dataset only labels fraud/legitimate; ghost jobs (real company, fake opening) require additional signals.

# %% [markdown]
# ## 10. Conclusion
# 
# - Built and compared **Logistic Regression** and **Multinomial Naive Bayes** classifiers on 17,880 job postings.
# - Used **TF-IDF vectorization** (unigrams + bigrams, 10K features) as the text representation.
# - **Logistic Regression** is the recommended model due to superior recall and AUC on the fraud class.
# - Key fraud indicators include terms like "apply", urgency language, and vague descriptions; legitimate indicators include specific company details, technical requirements, and benefit descriptions.
# - The companion **ORBIT SCAN web app** extends this with real-time LLM-powered analysis including ghost job detection.

# %%
print("\n✅ Analysis complete. All plots saved.")
