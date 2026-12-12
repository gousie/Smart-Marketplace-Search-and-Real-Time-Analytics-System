package com.smartweb;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class BaselineService {
    private final RestClient catalogueClient;

    public BaselineService(RestClient.Builder builder,
                           @Value("${smartweb.catalogue-url}") String catalogueUrl) {
        this.catalogueClient = builder.baseUrl(catalogueUrl).build();
    }

    public Result run(int size, int blockSize, int maxPrice, String category) {
        Snapshot snapshot = catalogueClient.get()
                .uri(uri -> uri.path("/api/catalogue/snapshot")
                        .queryParam("size", size)
                        .queryParam("category", category)
                        .queryParam("maxPrice", maxPrice)
                        .build())
                .retrieve().body(Snapshot.class);
        if (snapshot == null || snapshot.rows() == null || snapshot.expectedIds() == null) {
            throw new IllegalStateException("Catalogue snapshot was unavailable");
        }
        return scan(snapshot.rows(), snapshot.expectedIds(), snapshot.handCheckedIds(), blockSize, maxPrice, category);
    }

    /** Pure Java baseline; SQL filtering happens independently in the Drizzle snapshot endpoint. */
    public static Result scan(List<Row> rows, List<String> expectedIds, List<String> handCheckedIds,
                              int blockSize, int maxPrice, String category) {
        if (blockSize < 1) throw new IllegalArgumentException("Block size must be positive");
        List<String> observedIds = new ArrayList<>();
        List<TraceRow> trace = new ArrayList<>();
        int comparisons = 0;
        int blockReads = 0;
        long started = System.nanoTime();
        for (int index = 0; index < rows.size(); index++) {
            Row row = rows.get(index);
            if (index % blockSize == 0) blockReads++;
            boolean categoryMatch = Objects.equals(row.category(), category);
            boolean inStock = row.stock() > 0;
            boolean withinBudget = row.price() <= maxPrice;
            comparisons += 3;
            boolean included = categoryMatch && inStock && withinBudget;
            if (included) observedIds.add(row.id());
            if (index < 20) trace.add(new TraceRow(row.id(), row.title(), row.category(), row.price(), row.stock(),
                    categoryMatch, inStock, withinBudget, included));
        }
        double elapsedMs = (System.nanoTime() - started) / 1_000_000.0;
        int n = rows.size();
        int logarithmicSpan = n <= 1 ? 0 : (int) Math.ceil(Math.log(n) / Math.log(2));
        CostModel model = new CostModel(3 * n, (n + blockSize - 1) / blockSize,
                (n + blockSize - 1) / blockSize, 5 * n, 3 + logarithmicSpan, 3);
        Boolean handFixtureAgrees = n == 20 && "Laptops".equals(category) && maxPrice == 60000
                && handCheckedIds != null ? expectedIds.equals(handCheckedIds) : null;
        return new Result(n, category, maxPrice, blockSize, comparisons, blockReads, elapsedMs,
                expectedIds, observedIds, expectedIds.equals(observedIds), trace, model,
                handCheckedIds, handFixtureAgrees, "Independent PostgreSQL filter on the same ordered catalogue prefix");
    }

    public record Row(String id, String title, String category, int price, int stock) {}
    public record Snapshot(List<Row> rows, List<String> expectedIds, List<String> handCheckedIds, String ordering) {}
    public record TraceRow(String id, String title, String category, int price, int stock,
                           boolean categoryMatch, boolean inStock, boolean withinBudget, boolean included) {}
    public record CostModel(int ramComparisons, int sequentialBlockReads, int cacheObliviousMisses,
                            int parallelWork, int parallelSpan, int idealPramPredicateSteps) {}
    public record Result(int datasetSize, String category, int maxPrice, int blockSize, int operationCount,
                         int blockReads, double elapsedMs, List<String> expectedIds, List<String> observedIds,
                         boolean passed, List<TraceRow> trace, CostModel model, List<String> handCheckedIds,
                         Boolean handFixtureAgrees, String oracle) {}
}
