export type GuideStep = {
    title: string;
    text: string;
};

export type FaqItem = {
    question: string;
    answer: string;
};

export type ToolGuideContent = {
    steps: GuideStep[];
    faqs: FaqItem[];
};

type ToolGuideProps = ToolGuideContent & {
    toolName: string;
};

export default function ToolGuide({ toolName, steps, faqs }: ToolGuideProps) {
    return (
        <div className="tool-guide">
            <section className="tool-guide-card" aria-labelledby="tool-guide-steps">
                <h2 id="tool-guide-steps">{toolName} nasıl kullanılır?</h2>
                <ol className="tool-guide-steps">
                    {steps.map((step, index) => (
                        <li key={step.title}>
                            <span className="tool-guide-step-number" aria-hidden="true">
                                {index + 1}
                            </span>
                            <div>
                                <h3>{step.title}</h3>
                                <p>{step.text}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </section>

            <section className="tool-guide-card" aria-labelledby="tool-guide-faq">
                <h2 id="tool-guide-faq">Sık sorulan sorular</h2>
                <div className="tool-faq">
                    {faqs.map((faq) => (
                        <details key={faq.question}>
                            <summary>{faq.question}</summary>
                            <p>{faq.answer}</p>
                        </details>
                    ))}
                </div>
            </section>
        </div>
    );
}
