export const DEFAULT_PYTHON_CODE = `# Mini Project - Expense Tracker in Python
# Fulfills all constraints: uses loops, conditionals, lists, & dicts.
# Contains NO user-defined functions and NO file handling.

print("Welcome to Expense Tracker 💸")
print()

# List to store all expense records (represented as Python dictionaries)
expenses = []

# Main Program Loop
while True:
    print("======= MENU =======")
    print("[1] Add Expense")
    print("[2] View All Expenses")
    print("[3] View Total Spending")
    print("[4] Exit")
    print("====================")
    
    choice = input("Enter your choice (1-4): ")
    print()
    
    if choice == '1':
        # Prompt user for detailed information
        date = input("Enter date (DD-MM-YYYY): ")
        category = input("Enter category (e.g. Food, Transport, Rent): ")
        description = input("Enter description: ")
        
        # Numeric input loop with validation
        while True:
            amount_str = input("Enter amount ($): ")
            
            # Manual validation without functions or advanced imports
            is_valid = True
            for char in amount_str:
                if not (char.isdigit() or char == '.'):
                    is_valid = False
            
            # Check edge cases
            if is_valid and amount_str.count('.') <= 1 and len(amount_str) > 0:
                amount = float(amount_str)
                break
            else:
                print("Invalid amount! Please enter a numeric value.")
        
        # Store properties in a Dictionary
        expense = {
            'date': date,
            'category': category,
            'description': description,
            'amount': amount
        }
        
        # Append to our local list
        expenses.append(expense)
        print()
        print("Expense added successfully! ✅")
        print()
        
    elif choice == '2':
        # View recorded records
        if len(expenses) == 0:
            print("No expenses recorded yet! 📭")
        else:
            print("------------------------------------------------------------")
            print(f"{'Date':<12} | {'Category':<15} | {'Description':<20} | {'Amount':<10}")
            print("------------------------------------------------------------")
            for exp in expenses:
                date_val = exp['date']
                cat_val = exp['category']
                desc_val = exp['description']
                amt_val = f"\\$\\{exp['amount']:.2f\\}"  # formatting
                print(f"{date_val:<12} | {cat_val:<15} | {desc_val:<20} | {amt_val:<10}")
            print("------------------------------------------------------------")
        print()
        
    elif choice == '3':
        # Calculate totals dynamically
        total = 0.0
        for exp in expenses:
            total += exp['amount']
        
        print(f"Total spending so far: \\$\\{total:.2f\\} 💰")
        print()
        
    elif choice == '4':
        # Graceful exit without system imports
        print("Thank you for using Expense Tracker! Goodbye! 👋")
        break
        
    else:
        print("Invalid choice! Please select a valid option (1-4).")
        print()
`;
