const cases=[
{key:'retail',icon:'receipt',name:'Where did the revenue go?',type:'Retail analytics',time:'60–90 min',source:'Chen, D. · Online Retail (2015)',doi:'C5BW33',
brief:'A retailer’s sales dashboard counts every positive line and ignores returns. The controller needs a September reconciliation before signing off. How much does the dashboard overstate net invoice-line value under these rules?',
data:'September 2011 extract from a UK retailer. Each row is a line, not an invoice. Product and line IDs are absent. Matching rows do not prove duplication. Five columns retained and renamed, dates reduced to days, customer identifiers removed. Prices are in pounds. A C prefix marks cancellations. Negative quantities may also be adjustments.',
fields:'invoice · order identifier\nquantity · signed units\ndate · invoice date\nprice · pounds per unit\ncountry · buyer location',
tasks:['Keep lines with a positive price. Preserve repeated lines unless you have evidence of duplication. Calculate signed line value.','Sum positive amounts into gross. Return credits as the positive magnitude of all negative amounts. Net equals gross minus credits.','Count distinct invoices with positive lines. Calculate the percent of gross reversed as credits. Do not round intermediate amounts.'],
outputs:['gross','credits','net','invoices','credit_pct'],
hints:['Use a mask on price, then multiply two aligned columns.','Use .nunique() on invoice IDs, not the number of rows. Clip the value series above or below zero to separate credits.'],
solution:`def analyse(df):
    clean = df[df.price > 0]
    amount = clean.quantity * clean.price
    gross = amount.clip(lower=0).sum()
    credits = -amount.clip(upper=0).sum()
    orders = clean.loc[amount > 0, "invoice"].nunique()
    return dict(gross=gross, credits=credits,
                net=gross-credits, invoices=orders,
                credit_pct=100*credits/gross)`,
why:'A sale of three units at £4 followed by a return of one creates £12 gross, £4 credit and £8 net. Absolute values would wrongly count £16. The extract measures invoice activity, not cash received. Some September credits may reverse earlier purchases.',
stress:'df.iloc[::3].copy()',extend:'Rank countries by both net value and credit percentage. Exclude very small denominators and justify your threshold. Show whether the top countries change.',
decision:'Should the controller replace the dashboard figure? State the difference in pounds and explain why it is not a measure of profit.',related:102},
{key:'bikes',icon:'bike',name:'How many bikes tomorrow?',type:'Demand forecasting',time:'90–120 min',source:'Fanaee-T, H. · Bike Sharing (2013)',doi:'C5W894',
brief:'A bike-share operations team needs a daily staffing forecast. Compare yesterday’s count with the same weekday last week. Decide which rule to pilot and whether weekends need a separate forecast.',
data:'Daily Capital Bikeshare totals from 2011 and 2012. Seven selected columns from day.csv. Dates and ride totals renamed. The day’s casual and registered counts add up to the target. They are available after the day ends.',
fields:'date · service day\nweekday · Sunday = 0\nholiday, workingday · 0 or 1\ncasual, registered · rider counts\nrides · daily target',
tasks:['Sort by date, check for missing dates and verify the component sum. Build one-day and seven-day lags before making the split.','For dates from 2012-07-01 onward, compute mean absolute error for each rule. Use actual past observations in this rolling one-day forecast.','Report seven-day MAE for working and nonworking days. Also compare both rules on weekends (weekday 0 or 6) and separately on weekday holidays (holiday = 1 outside weekends). Keep the units in rides per day.'],
outputs:['test_days','yesterday_mae','weekly_mae','work_mae','off_mae','weekend_one','weekend_week','holiday_one','holiday_week'],
hints:['Use shift(7) on a sorted daily series. Test that dates are consecutive first.','Build absolute errors on the full timeline, then use a date mask. If you shift after splitting, the first week will disappear.'],
solution:`def analyse(df):
    d = df.sort_values("date")
    assert (pd.to_datetime(d.date).diff().dropna().dt.days == 1).all()
    assert (d.casual+d.registered == d.rides).all()
    test = d.date >= "2012-07-01"
    one = d.rides.diff(1).abs()
    week = d.rides.diff(7).abs()
    work = d.workingday == 1
    weekend = test & d.weekday.isin([0,6])
    holiday = test & ~weekend & d.holiday.eq(1)
    return dict(test_days=test.sum(),
        yesterday_mae=one[test].mean(), weekly_mae=week[test].mean(),
        work_mae=week[test & work].mean(), off_mae=week[test & ~work].mean(),
        weekend_one=one[weekend].mean(), weekend_week=week[weekend].mean(),
        holiday_one=one[holiday].mean(), holiday_week=week[holiday].mean())`,
why:'Suppose Tuesday has 140 rides, Monday 85 and the previous Tuesday 130. The two errors are 55 and 10. We take absolute values before averaging so underestimates cannot cancel overestimates. The chronological split protects the forecast from future information.',
stress:'df.iloc[:-23].sample(frac=1, random_state=12).copy()',extend:'Train a regression on lagged rides and calendar fields through June. Compare on exactly the same dates. Investigate the five largest misses and document whether the same model would work seven days ahead.',
decision:'Which baseline wins, and by how many rides per day? Identify an operational risk hidden by the overall average.',related:39},
{key:'markets',icon:'chart-no-axes-combined',name:'Audit a market signal',type:'Quantitative research',time:'2–3 hours',source:'Brown, M. · Dow Jones Index (2013)',doi:'C5788V',
brief:'A researcher claims last week’s winning shares tend to win again. Test a simple forecast before anyone builds a trading system. A credible negative result is a successful outcome.',
data:'A historical panel of 30 Dow components in early 2011. Five selected and renamed fields, dates standardized and rows sorted. Returns are open to close in percentage points. This short sample does not measure current investment performance.',
fields:'date · end of observation week\nsymbol · company ticker\nquarter · 1 or 2\nchange · current week percent change\nnext_change · future outcome only',
tasks:['Reserve quarter 2 for evaluation. In quarter 1 drop the final observation date so its next-week label cannot reach into quarter 2. Fit a line with an intercept using only change.','On all quarter 2 rows predict next_change. Compare MAE to a forecast of zero. Count dates separately from observations because stocks in the same week can move together.','Return the fitted slope and the percent of test rows with equal predicted and observed signs. Use np.sign for ties. Do not use next_change as an input.'],
outputs:['train_rows','test_weeks','slope','zero_mae','model_mae','direction_pct'],
hints:['A label belongs to the following week. Use a strict date cutoff on the training set.','Subtract training means before computing covariance divided by variance. Recover the intercept from the same two means.'],
solution:`def analyse(df):
    a = df[df.quarter == 1]
    a = a[a.date < a.date.max()]
    b = df[df.quarter == 2]
    x, y = a.change, a.next_change
    dx = x-x.mean()
    slope = (dx*(y-y.mean())).sum()/(dx**2).sum()
    pred = y.mean()+slope*(b.change-x.mean())
    actual = b.next_change
    return dict(train_rows=len(a), test_weeks=b.date.nunique(),
        slope=slope, zero_mae=actual.abs().mean(),
        model_mae=(pred-actual).abs().mean(),
        direction_pct=100*(np.sign(pred)==np.sign(actual)).mean())`,
why:'Fitting the intercept makes the average training residual zero. The remaining slope is the cross-product of centred observations divided by squared input spread. A positive slope on past data can coexist with a worse future error. Even a correctly signed forecast need not cover execution costs.',
stress:'df[df.symbol != "AA"].copy()',extend:'Construct weekly portfolios of five names using forecasts only. Compare with an equal-weight benchmark after hypothetical costs of 0, 10 and 25 basis points per traded dollar. Report turnover and identify the effect of excluding the best week. Rank descending with ticker as the tie breaker. Equal weight the top five at next open and liquidate at that week’s close. Charge both legs including initial entry and final exit. Use the same convention for the benchmark. Keep the exercise historical.',
decision:'Would you fund a larger research trial? Distinguish forecast error, directional accuracy and net profit. Explain the small number of distinct test weeks and why adjacent weeks may be related.',related:95},
{key:'bank',icon:'landmark',name:'Can a campaign score be trusted?',type:'Classification audit',time:'2–3 hours',source:'Moro, S., Rita, P. & Cortez, P. · Bank Marketing (2014)',doi:'C5K306',
brief:'A bank’s historical contact report shows impressive conversion rates for long calls. The team asks whether this helps choose whom to contact before a call. Show the timing problem with two transparent rules.',
data:'Six selected columns from the Portuguese bank-full file, retaining source order. Sensitive demographic fields omitted. The data describe observed contacts, not a randomized experiment. This is a retrospective model audit.',
fields:'month · contact month\ncontact · channel\nprevious · prior contacts\npoutcome · previous campaign outcome\nduration · seconds after call ends\ny · subscription outcome yes/no',
tasks:['On all rows, calculate the positive rate and the accuracy of a classifier that always predicts no. Express all outputs as percentages from 0 to 100.','Use poutcome equal to success as a pre-call positive flag. Compute precision and recall for y equal to yes. Count unknown previous outcomes as unflagged.','For diagnosis only, compute precision and recall for duration at least 300 seconds. Explain why this rule is unusable before dialling.'],
outputs:['positive_pct','always_no_pct','prior_precision','prior_recall','duration_precision','duration_recall'],
hints:['Precision divides true positives by all flags. Recall divides true positives by all actual subscriptions.','Convert yes to a boolean. The average of this mask restricted to flagged rows gives precision as a fraction.'],
solution:`def analyse(df):
    yes = df.y.eq("yes")
    def scores(flag):
        tp = (yes & flag).sum()
        return 100*tp/flag.sum(), 100*tp/yes.sum()
    pp, pr = scores(df.poutcome.eq("success"))
    dp, dr = scores(df.duration >= 300)
    return dict(positive_pct=100*yes.mean(),
        always_no_pct=100*(~yes).mean(),
        prior_precision=pp, prior_recall=pr,
        duration_precision=dp, duration_recall=dr)`,
why:'An always-negative rule can appear accurate while finding zero subscribers. Restricting to long conversations uses information that only exists after the decision. Even if duration predicts the outcome well, forcing longer calls has no demonstrated causal effect.',
stress:'df.iloc[::2].copy()',extend:'Hold out the last 20% in source order as a proxy for chronology. No complete dates or customer IDs are supplied. Explain why timing and customer overlap cannot be independently verified. Compare the prior-outcome flag with a logistic regression restricted to genuinely pre-call fields. Report a confusion matrix and discuss potential repeated contacts across splits.',
decision:'Which performance claim would you reject? Include both the missed-positive burden and what you would need before a real pilot.',related:26},
{key:'energy',icon:'building-2',name:'Estimate a building’s heating load',type:'Regression and validation',time:'2–3 hours',source:'Tsanas, A. & Xifara, A. · Energy Efficiency (2012)',doi:'C51307',
brief:'A design studio wants to estimate heating load for building shapes it has never evaluated. Test whether a linear model improves on the training mean when two compactness levels are held out.',
data:'Published simulation results for 768 building designs, not observed utility bills. The original eight inputs and two outputs have descriptive names here. Empty spreadsheet rows were removed. Report heating errors in simulator target units because physical units are unspecified here. Related designs share geometry.',
fields:'compact · relative compactness\nsurface, wall, roof · area measures\nheight · overall height\norientation · coded direction\nglazing · glazed area fraction\ndistribution · glazing pattern code\nheating, cooling · simulator outcomes',
tasks:['Hold out every row whose compact value equals 0.62 or 0.98. Use the other shapes for training. Return the number of training shapes and the number of held-out designs.','Fit ordinary least squares with an intercept on height, wall and glazing only. Predict heating. Exclude cooling because it is a second simulator output.','Compute test MAE against the training mean and the fitted model. Also return signed bias as mean prediction minus actual.'],
outputs:['train_shapes','test_rows','mean_mae','model_mae','bias'],
hints:['Use isin to select the two extreme geometries. Split before fitting.','np.linalg.lstsq can fit a design matrix containing a column of ones. Alternatively use sklearn.linear_model.LinearRegression.'],
solution:`def analyse(df):
    mask = df.compact.isin([0.62, 0.98])
    X = np.column_stack([np.ones(len(df)),df.height,df.wall,df.glazing])
    y = df.heating.to_numpy()
    beta = np.linalg.lstsq(X[~mask],y[~mask],rcond=None)[0]
    residual = X[mask] @ beta-y[mask]
    return dict(train_shapes=df.loc[~mask,"compact"].nunique(),
        test_rows=int(mask.sum()),
        mean_mae=np.abs(y[mask]-y[~mask].mean()).mean(),
        model_mae=np.abs(residual).mean(), bias=residual.mean())`,
why:'An ordinary random split can place differently oriented versions of the same geometry on both sides. Holding out complete shape groups makes the test harder. Bias indicates systematic overestimation or underestimation, while absolute error captures the size of both.',
stress:'df.iloc[::2].copy()',extend:'Use leave-one-shape-out validation and compare a shallow tree with the linear model. Report errors for each geometry. Explain why neither can be presented as validated on real energy bills.',
decision:'Would you use this estimate to prioritize expensive simulations? State the acceptable error you would ask the engineering team to define.',related:37},
{key:'sensors',icon:'wind',name:'Investigate missing sensor readings',type:'Data engineering',time:'90–120 min',source:'De Vito, S. · Air Quality (2008)',doi:'C59K5F',
brief:'An environmental monitoring team sees large negative carbon monoxide readings. Determine whether the daily dashboard can be trusted. Design a quality gate that makes incomplete days visible.',
data:'Four selected fields from the hourly Italian Air Quality series. Combined date and time, parsed decimal commas and removed empty trailing rows. Treat the timestamps as recorded local time. The source uses −200 as a missing-value marker.',
fields:'time · local timestamp\nco · reference CO, mg/m³\ntemperature · degrees Celsius\nhumidity · relative humidity (%)',
tasks:['Sort by timestamp. Count −200 values in co and replace only those with missing values. Preserve genuine zeros.','Compute the longest consecutive run of missing CO observations. Check the spacing is hourly so a run length counts hours.','For each calendar day count valid CO readings. Keep days with 18 or more. Report the number of qualifying days and the unweighted mean of their daily averages.'],
outputs:['missing','longest_run','valid_days','daily_mean'],
hints:['After sorting, transform time to a datetime. Use co.mask(co == -200).','Start a new run when the missing flag changes. Group by the date part of time to get daily counts and means.'],
solution:`def analyse(df):
    d = df.sort_values("time")
    t = pd.to_datetime(d.time)
    assert (t.diff().dropna()==pd.Timedelta(hours=1)).all()
    co = d.co.mask(d.co.eq(-200))
    bad = co.isna()
    group = bad.ne(bad.shift()).cumsum()
    longest = bad.groupby(group).sum().max()
    by_day = co.groupby(t.dt.date).agg(["count","mean"])
    valid = by_day.loc[by_day["count"]>=18,"mean"]
    return dict(missing=bad.sum(),longest_run=longest,
        valid_days=len(valid),daily_mean=valid.mean())`,
why:'A sentinel like −200 is numerically valid but physically meaningless here. Including it can overwhelm a day’s mean. Giving each accepted day equal weight differs from pooling all readings when their counts vary. Missing hours could still cluster at the busiest times.',
stress:'df.iloc[200:4900].sample(frac=1,random_state=7).copy()',extend:'Report the first and last partial dates separately. Compare thresholds of 12, 18 and 22 valid hours on complete calendar dates only. Plot coverage by hour and month. Distinguish absent timestamps from recorded markers. Specify what arrival logs you need to detect delays. Missing readings alone cannot prove a hardware outage.',
decision:'Would you display the daily statistic, flag it, or suppress it? Explain how the threshold affects both coverage and bias.',related:109}
]
